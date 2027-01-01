import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  decideTaskTransition,
  type ProjectTaskSnapshot,
  type TaskLifecyclePolicy,
  type TransitionTaskCommand,
} from '../src/index.js';

const policy: TaskLifecyclePolicy = {
  version: 'projects-policy-v1',
  transitions: {
    backlog: ['ready', 'canceled'],
    ready: ['in_progress', 'blocked', 'canceled'],
    in_progress: ['blocked', 'completed', 'canceled'],
    blocked: ['ready', 'in_progress', 'canceled'],
    completed: [],
    canceled: [],
  },
  blockedReasonCodes: new Set(['dependency', 'external_wait']),
  cancellationReasonCodes: new Set(['duplicate', 'no_longer_needed']),
  requireBlockedReason: true,
  requireCancellationReason: true,
};
const task: ProjectTaskSnapshot = {
  id: 'task_00000001',
  projectId: 'project_00000001',
  state: 'in_progress',
  revision: 4,
  dependencyIds: ['task_00000002'],
};
const command: TransitionTaskCommand = {
  commandId: 'command_00000002',
  actorId: 'actor_00000002',
  expectedRevision: 4,
  targetState: 'completed',
  occurredAt: '2026-11-27T10:00:00.000Z',
};

test('completion emits a versioned event when every dependency is complete', () => {
  const decision = decideTaskTransition({
    task,
    dependencies: [{ id: 'task_00000002', state: 'completed' }],
    command,
    policy,
  });
  assert.equal(decision.allowed, true);
  if (!decision.allowed) return;
  assert.equal(decision.next.state, 'completed');
  assert.equal(decision.next.completedAt, command.occurredAt);
  assert.deepEqual(decision.event, {
    type: 'projects.task.transitioned',
    eventVersion: 1,
    commandId: command.commandId,
    actorId: command.actorId,
    projectId: task.projectId,
    taskId: task.id,
    previousState: 'in_progress',
    nextState: 'completed',
    revision: 5,
    occurredAt: command.occurredAt,
    policyVersion: policy.version,
  });
});

test('missing and malformed policies fail closed', () => {
  const input = {
    task,
    dependencies: [{ id: 'task_00000002', state: 'completed' as const }],
    command,
  };
  assert.equal(decideTaskTransition(input).reason, 'policy_unavailable');
  const malformed = {
    ...policy,
    transitions: { ...policy.transitions, completed: ['completed'] },
  } as TaskLifecyclePolicy;
  assert.equal(decideTaskTransition({ ...input, policy: malformed }).reason, 'policy_unavailable');
});

test('completion fails when dependency evidence is missing or incomplete', () => {
  assert.equal(
    decideTaskTransition({ task, dependencies: [], command, policy }).reason,
    'invalid_input',
  );
  assert.equal(
    decideTaskTransition({
      task,
      dependencies: [{ id: 'task_00000002', state: 'in_progress' }],
      command,
      policy,
    }).reason,
    'dependency_incomplete',
  );
});

test('illegal, stale and duplicate commands are denied', () => {
  const dependencies = [{ id: 'task_00000002', state: 'completed' as const }];
  assert.equal(
    decideTaskTransition({
      task,
      dependencies,
      command: { ...command, targetState: 'backlog' },
      policy,
    }).reason,
    'invalid_transition',
  );
  assert.equal(
    decideTaskTransition({
      task,
      dependencies,
      command: { ...command, expectedRevision: 3 },
      policy,
    }).reason,
    'stale_revision',
  );
  assert.equal(
    decideTaskTransition({
      task,
      dependencies,
      command,
      policy,
      processedCommandIds: new Set([command.commandId]),
    }).reason,
    'duplicate_command',
  );
});

test('blocked and canceled transitions require configured reason codes', () => {
  const ready: ProjectTaskSnapshot = {
    ...task,
    state: 'ready',
    dependencyIds: [],
  };
  const base = { ...command, targetState: 'blocked' as const };
  assert.equal(
    decideTaskTransition({ task: ready, dependencies: [], command: base, policy }).reason,
    'invalid_input',
  );
  assert.equal(
    decideTaskTransition({
      task: ready,
      dependencies: [],
      command: { ...base, blockedReasonCode: 'external_wait' },
      policy,
    }).allowed,
    true,
  );
  assert.equal(
    decideTaskTransition({
      task: ready,
      dependencies: [],
      command: {
        ...command,
        targetState: 'canceled',
        cancellationReasonCode: 'unknown',
      },
      policy,
    }).reason,
    'invalid_input',
  );

  const optionalReasonPolicy: TaskLifecyclePolicy = {
    ...policy,
    requireBlockedReason: false,
  };
  const blocked = decideTaskTransition({
    task: ready,
    dependencies: [],
    command: base,
    policy: optionalReasonPolicy,
  });
  assert.equal(blocked.allowed, true);
  if (!blocked.allowed) return;
  assert.equal(
    decideTaskTransition({
      task: blocked.next,
      dependencies: [],
      command: {
        ...command,
        expectedRevision: blocked.next.revision,
        targetState: 'in_progress',
      },
      policy: optionalReasonPolicy,
    }).allowed,
    true,
  );
});

test('self-dependencies and inconsistent terminal metadata are rejected', () => {
  const selfDependent: ProjectTaskSnapshot = {
    ...task,
    dependencyIds: [task.id],
  };
  assert.equal(
    decideTaskTransition({
      task: selfDependent,
      dependencies: [{ id: task.id, state: 'completed' }],
      command,
      policy,
    }).reason,
    'invalid_input',
  );
  const malformedCompleted: ProjectTaskSnapshot = {
    ...task,
    state: 'completed',
    completedAt: command.occurredAt,
    blockedReasonCode: 'dependency',
  };
  assert.equal(
    decideTaskTransition({
      task: malformedCompleted,
      dependencies: [{ id: 'task_00000002', state: 'completed' }],
      command,
      policy,
    }).reason,
    'invalid_input',
  );
});
