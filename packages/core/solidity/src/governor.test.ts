import test from 'ava';
import { governor } from '.';

import type { GovernorOptions } from './governor';
import { OptionsError } from './error';
import { buildGovernor } from './governor';
import { printContract } from './print';

function testGovernor(title: string, opts: Partial<GovernorOptions>) {
  test(title, t => {
    const c = buildGovernor({
      name: 'MyGovernor',
      delay: '1 week',
      period: '1 week',
      settings: false,
      ...opts,
    });
    t.snapshot(printContract(c));
  });
}

/**
 * Tests external API for equivalence with internal API
 */
function testAPIEquivalence(title: string, opts?: GovernorOptions) {
  test(title, t => {
    t.is(
      governor.print(opts),
      printContract(
        buildGovernor({
          name: 'MyGovernor',
          delay: '1 day',
          period: '1 week',
          ...opts,
        }),
      ),
    );
  });
}

testGovernor('governor with proposal threshold', {
  proposalThreshold: '1',
});

testGovernor('governor with custom block time', {
  blockTime: 6,
});

testGovernor('governor with custom decimals', {
  decimals: 6,
  proposalThreshold: '1',
  quorumMode: 'absolute',
  quorumAbsolute: '1',
});

testGovernor('governor with 0 decimals', {
  decimals: 0,
  proposalThreshold: '1',
  quorumMode: 'absolute',
  quorumAbsolute: '1',
});

testGovernor('governor with settings', {
  settings: true,
  proposalThreshold: '1',
});

testGovernor('governor with storage', {
  storage: true,
});

testGovernor('governor with erc20votes', {
  votes: 'erc20votes',
});

testGovernor('governor with erc721votes', {
  votes: 'erc721votes',
});

testGovernor('governor with erc721votes omit decimals', {
  votes: 'erc721votes',
  decimals: 6,
  proposalThreshold: '1',
  quorumMode: 'absolute',
  quorumAbsolute: '5',
});

testGovernor('governor with erc721votes settings omit decimals', {
  votes: 'erc721votes',
  decimals: 6,
  proposalThreshold: '10',
  settings: true,
});

testGovernor('governor with percent quorum', {
  quorumMode: 'percent',
  quorumPercent: 6,
});

testGovernor('governor with fractional percent quorum', {
  quorumMode: 'percent',
  quorumPercent: 0.5,
});

testGovernor('governor with openzeppelin timelock', {
  timelock: 'openzeppelin',
});

testGovernor('governor with compound timelock', {
  timelock: 'compound',
});

testGovernor('governor with blocknumber, updatable settings', {
  clockMode: 'blocknumber',
  delay: '1 day',
  period: '2 weeks',
  settings: true,
});

testGovernor('governor with blocknumber, non-updatable settings', {
  clockMode: 'blocknumber',
  delay: '1 block',
  period: '2 weeks',
  settings: false,
});

testGovernor('governor with timestamp clock mode, updatable settings', {
  clockMode: 'timestamp',
  delay: '1 day',
  period: '2 weeks',
  settings: true,
});

testGovernor('governor with timestamp clock mode, non-updatable settings', {
  clockMode: 'timestamp',
  delay: '1 day',
  period: '2 weeks',
  settings: false,
});

testGovernor('governor with erc20votes, upgradable', {
  votes: 'erc20votes',
  upgradeable: 'uups',
});

testGovernor('governor with crossChainExecution', {
  crossChainExecution: true,
});

testGovernor('governor with crossChainExecution, no timelock', {
  crossChainExecution: true,
  timelock: false,
});

testGovernor('governor with crossChainExecution, storage, settings', {
  crossChainExecution: true,
  storage: true,
  settings: true,
});

testGovernor('governor with crossChainExecution, upgradable', {
  crossChainExecution: true,
  upgradeable: 'uups',
});

testAPIEquivalence('API default');

testAPIEquivalence('API basic', {
  name: 'CustomGovernor',
  delay: '2 weeks',
  period: '2 week',
});

testAPIEquivalence('API basic upgradeable', {
  name: 'CustomGovernor',
  delay: '2 weeks',
  period: '2 week',
  upgradeable: 'uups',
});

test('API assert defaults', async t => {
  t.is(governor.print(governor.defaults), governor.print());
});

test('API isAccessControlRequired', async t => {
  t.is(governor.isAccessControlRequired({ upgradeable: 'uups' }), false);
  t.is(governor.isAccessControlRequired({}), false);
});

test('reports all invalid options at once', async t => {
  const error = t.throws(
    () =>
      buildGovernor({
        name: 'MyGovernor',
        delay: 'a',
        period: 'b',
        proposalThreshold: 'c',
        decimals: -1,
        quorumMode: 'absolute',
        quorumAbsolute: 'd',
      }),
    { instanceOf: OptionsError },
  );
  t.deepEqual(error!.messages, {
    decimals: 'Not a valid number',
    delay: 'Bad duration format',
    period: 'Bad duration format',
    proposalThreshold: 'Not a valid number',
    quorumAbsolute: 'Not a valid number',
  });
});

test('reports only the invalid options', async t => {
  const error = t.throws(
    () =>
      buildGovernor({
        name: 'MyGovernor',
        delay: '1 day',
        period: '1 month',
        clockMode: 'timestamp',
        quorumMode: 'percent',
        quorumPercent: 101,
        quorumAbsolute: 'not used in percent mode',
      }),
    { instanceOf: OptionsError },
  );
  t.deepEqual(error!.messages, {
    period: 'Invalid unit for timestamp',
    quorumPercent: 'Invalid percentage',
  });
});
