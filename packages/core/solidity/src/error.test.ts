import test from 'ava';

import { OptionsError, validateAll } from './error';

const fail = (messages: Record<string, string>) => () => {
  throw new OptionsError(messages);
};

test('validateAll passes when every validation passes', t => {
  t.notThrows(() =>
    validateAll(
      () => {},
      () => {},
    ),
  );
});

test('validateAll merges the messages of every failed validation', t => {
  const error = t.throws(() => validateAll(fail({ a: 'bad a' }), () => {}, fail({ b: 'bad b', c: 'bad c' })), {
    instanceOf: OptionsError,
  });
  t.deepEqual(error!.messages, { a: 'bad a', b: 'bad b', c: 'bad c' });
});

test('validateAll keeps the first message for an option', t => {
  const error = t.throws(() => validateAll(fail({ a: 'first' }), fail({ a: 'second' })), { instanceOf: OptionsError });
  t.deepEqual(error!.messages, { a: 'first' });
});

test('validateAll does not hide unexpected errors', t => {
  const unexpected = new TypeError('unexpected');
  const error = t.throws(() =>
    validateAll(fail({ a: 'bad a' }), () => {
      throw unexpected;
    }),
  );
  t.is(error, unexpected);
});
