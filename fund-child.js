"use strict";

const EXPECTED = Object.freeze({
  chainId: 8453,
  chainIdHex: "0x2105",
  account: "0x8e61edc567503a7d3b3554c51230f512c4ea7b1e",
  childSolver: "0x03b7fe47d392df25e8d3723fd5436debfabff510",
  termsHash: "0x11758b68d04cac47197f157907f4196287c3192c100ccdf0db767a514bf991c8",
  policyHash: "0x23dfab0bdb8c537b2f67a19e54b0222cb5af5bb430b68f5861fadf6254827e51",
  childBountyId: "0xe2850422bfb2884c1c3f7d55300954e488e861893a9df50d36af4332eb3ec4a0",
  predictedChild: "0xc6432b0fe9e63bc0068f69e89b62223aaffba24a",
  termsRegistry: "0x35e5d49c12b75c119d33951c2c4f054c5732208c",
  usdc: "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913",
  factory: "0x082c52131aaf0c56e76b075f895eab6fcab6d2f9",
  fundingBaseUnits: 1_000_000n,
  solverRewardBaseUnits: 990_000n,
  verifierRewardBaseUnits: 10_000n,
  selectors: ["0x16d0f49a", "0x095ea7b3", "0x9d2e414c"],
  callDataSha256: [
    "d7a993e45719c170edd2f4a59ded06775dc58d6ba852ccf466734d33ba9b60b6",
    "3d99335f4d6565c16c738e20504114a2931b255e355ba002b24a8557ea920ee7",
    "de4cc18c5424250d27764120a37f1bcbce0d19dcd20c9dfbe1bedda19a7066a9",
  ],
});

const dom = Object.freeze({
  planBadge: document.querySelector("#plan-badge"),
  expectedWallet: document.querySelector("#expected-wallet"),
  predictedChild: document.querySelector("#predicted-child"),
  termsHash: document.querySelector("#terms-hash"),
  connect: document.querySelector("#connect-wallet"),
  start: document.querySelector("#start-funding"),
  status: document.querySelector("#status"),
  steps: [...document.querySelectorAll("[data-step]")],
});

const state = {
  plan: null,
  provider: null,
  account: null,
  busy: false,
};

function normalizeAddress(value) {
  return String(value || "").toLowerCase();
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function setStatus(message, tone = "neutral") {
  dom.status.textContent = message;
  dom.status.dataset.tone = tone;
}

function setStep(index, stepState, label) {
  const row = dom.steps[index];
  row.dataset.state = stepState;
  row.querySelector(".step-state").textContent = label;
}

function resetPendingSteps() {
  dom.steps.forEach((_, index) => setStep(index, "pending", "等待"));
}

function hexToBytes(value) {
  const hex = String(value).replace(/^0x/, "");
  assert(hex.length % 2 === 0 && /^[0-9a-f]+$/i.test(hex), "交易数据不是有效十六进制。");
  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", hexToBytes(value));
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function paddedAddress(address) {
  return normalizeAddress(address).slice(2).padStart(64, "0");
}

function parseWord(result, index) {
  const value = String(result || "").replace(/^0x/, "");
  const word = value.slice(index * 64, (index + 1) * 64);
  return word ? BigInt(`0x${word}`) : 0n;
}

function parseWordAddress(result, index) {
  const value = String(result || "").replace(/^0x/, "");
  const word = value.slice(index * 64, (index + 1) * 64);
  return word ? `0x${word.slice(24)}` : "0x0000000000000000000000000000000000000000";
}

function formatUnits(value, decimals, places = decimals) {
  const scale = 10n ** BigInt(decimals);
  const whole = value / scale;
  const fraction = (value % scale).toString().padStart(decimals, "0").slice(0, places);
  return places > 0 ? `${whole}.${fraction}` : whole.toString();
}

async function validatePlan(plan) {
  assert(plan?.schema_version === "quorum-reliability-bounty/funding-plan-v1", "计划版本不正确。");
  assert(plan.network?.chain_id === EXPECTED.chainId, "计划网络不是 Base 主网。");
  assert(plan.network?.chain_id_hex === EXPECTED.chainIdHex, "计划 Chain ID 不正确。");
  assert(normalizeAddress(plan.expected_wallet) === EXPECTED.account, "计划钱包不正确。");
  assert(normalizeAddress(plan.intended_child_solver) === EXPECTED.childSolver, "完成者钱包不正确。");
  assert(normalizeAddress(plan.terms_hash) === EXPECTED.termsHash, "条款哈希不正确。");
  assert(normalizeAddress(plan.policy_hash) === EXPECTED.policyHash, "策略哈希不正确。");
  assert(normalizeAddress(plan.child_bounty_id) === EXPECTED.childBountyId, "子任务 ID 不正确。");
  assert(normalizeAddress(plan.predicted_child_contract) === EXPECTED.predictedChild, "预测合约不正确。");
  assert(normalizeAddress(plan.settlement_token) === EXPECTED.usdc, "结算代币不是 Base USDC。");
  assert(normalizeAddress(plan.factory_contract) === EXPECTED.factory, "工厂合约不正确。");
  assert(normalizeAddress(plan.terms_registry) === EXPECTED.termsRegistry, "条款合约不正确。");
  assert(BigInt(plan.funding_base_units) === EXPECTED.fundingBaseUnits, "资助金额不是精确 1 USDC。");
  assert(
    BigInt(plan.solver_reward_base_units) === EXPECTED.solverRewardBaseUnits,
    "完成者奖励不是 0.99 USDC。",
  );
  assert(
    BigInt(plan.verifier_reward_base_units) === EXPECTED.verifierRewardBaseUnits,
    "验证奖励不是 0.01 USDC。",
  );
  assert(Array.isArray(plan.calls) && plan.calls.length === 3, "计划必须只有三笔交易。");

  const destinations = [EXPECTED.termsRegistry, EXPECTED.usdc, EXPECTED.factory];
  for (let index = 0; index < plan.calls.length; index += 1) {
    const call = plan.calls[index];
    assert(normalizeAddress(call.from) === EXPECTED.account, `第 ${index + 1} 笔来源钱包不正确。`);
    assert(normalizeAddress(call.to) === destinations[index], `第 ${index + 1} 笔目标合约不正确。`);
    assert(Number(call.value_wei) === 0, `第 ${index + 1} 笔不应发送 ETH。`);
    assert(String(call.data).slice(0, 10).toLowerCase() === EXPECTED.selectors[index], `第 ${index + 1} 笔方法不正确。`);
    assert(
      (await sha256Hex(call.data)) === EXPECTED.callDataSha256[index],
      `第 ${index + 1} 笔原始数据与锁定计划不一致。`,
    );
  }

  const approval = String(plan.calls[1].data).toLowerCase();
  const approvedSpender = `0x${approval.slice(34, 74)}`;
  const approvedAmount = BigInt(`0x${approval.slice(74, 138)}`);
  assert(approvedSpender === EXPECTED.factory, "USDC 授权对象不是官方工厂。");
  assert(approvedAmount === EXPECTED.fundingBaseUnits, "USDC 授权不是精确 1 USDC。");
}

async function loadPlan() {
  const response = await fetch("./fund-child-plan.json", { cache: "no-store" });
  assert(response.ok, "无法读取静态交易计划。");
  const plan = await response.json();
  await validatePlan(plan);
  state.plan = plan;
  dom.planBadge.textContent = "计划已锁定";
  dom.planBadge.dataset.state = "ready";
  dom.expectedWallet.textContent = EXPECTED.account;
  dom.predictedChild.textContent = EXPECTED.predictedChild;
  dom.termsHash.textContent = EXPECTED.termsHash;
  setStatus("计划校验通过。请在币安钱包的 DApp 浏览器中连接指定钱包。", "success");
}

function selectProvider() {
  const injected = window.ethereum;
  if (!injected) {
    throw new Error("没有检测到钱包。请在币安钱包内的 DApp 浏览器打开本页面。");
  }
  if (Array.isArray(injected.providers) && injected.providers.length > 0) {
    return (
      injected.providers.find((provider) => provider.isBinance || provider.isBinanceWallet) ||
      injected.providers[0]
    );
  }
  return injected;
}

async function request(method, params = []) {
  assert(state.provider?.request, "钱包连接已失效。");
  return state.provider.request({ method, params });
}

async function ensureBaseNetwork() {
  let chainId = String(await request("eth_chainId")).toLowerCase();
  if (chainId === EXPECTED.chainIdHex) {
    return;
  }
  try {
    await request("wallet_switchEthereumChain", [{ chainId: EXPECTED.chainIdHex }]);
  } catch (error) {
    if (Number(error?.code) !== 4902) {
      throw error;
    }
    await request("wallet_addEthereumChain", [
      {
        chainId: EXPECTED.chainIdHex,
        chainName: "Base",
        nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
        rpcUrls: ["https://mainnet.base.org"],
        blockExplorerUrls: ["https://basescan.org"],
      },
    ]);
  }
  chainId = String(await request("eth_chainId")).toLowerCase();
  assert(chainId === EXPECTED.chainIdHex, "钱包没有切换到 Base 主网。");
}

async function requireExpectedAccount() {
  const accounts = await request("eth_accounts");
  const account = normalizeAddress(accounts?.[0]);
  assert(account === EXPECTED.account, `连接的钱包不是指定地址：${EXPECTED.account}`);
  state.account = account;
}

async function readUsdcBalance(owner) {
  const result = await request("eth_call", [
    {
      to: EXPECTED.usdc,
      data: `0x70a08231${paddedAddress(owner)}`,
    },
    "latest",
  ]);
  return BigInt(result);
}

async function readAllowance(owner) {
  const result = await request("eth_call", [
    {
      to: EXPECTED.usdc,
      data: `0xdd62ed3e${paddedAddress(owner)}${paddedAddress(EXPECTED.factory)}`,
    },
    "latest",
  ]);
  return BigInt(result);
}

async function readTermsCommitment() {
  const result = await request("eth_call", [
    {
      to: EXPECTED.termsRegistry,
      data: `0x9fcb0985${EXPECTED.termsHash.slice(2)}`,
    },
    "latest",
  ]);
  return {
    publisher: normalizeAddress(parseWordAddress(result, 0)),
    publishedAt: parseWord(result, 1),
  };
}

async function readChainState() {
  await ensureBaseNetwork();
  await requireExpectedAccount();

  const [ethHex, usdcBalance, allowance, commitment, childCode, childUsdc] = await Promise.all([
    request("eth_getBalance", [EXPECTED.account, "latest"]),
    readUsdcBalance(EXPECTED.account),
    readAllowance(EXPECTED.account),
    readTermsCommitment(),
    request("eth_getCode", [EXPECTED.predictedChild, "latest"]),
    readUsdcBalance(EXPECTED.predictedChild),
  ]);

  const ethBalance = BigInt(ethHex);
  const childExists = childCode !== "0x" && childCode !== "0x0";
  const termsPublished = commitment.publishedAt > 0n;

  if (termsPublished) {
    assert(commitment.publisher === EXPECTED.account, "条款已由其他钱包发布，停止操作。");
  }
  assert(allowance <= EXPECTED.fundingBaseUnits, "发现超过 1 USDC 的既有授权，停止操作。");
  if (!childExists) {
    assert(usdcBalance >= EXPECTED.fundingBaseUnits, "钱包 USDC 不足 1 USDC。");
    assert(ethBalance > 0n, "钱包没有 Base ETH 支付手续费。");
  }
  if (childExists) {
    assert(childUsdc === EXPECTED.fundingBaseUnits, "预测子任务存在，但资金不是精确 1 USDC。");
  }

  return {
    ethBalance,
    usdcBalance,
    allowance,
    termsPublished,
    childExists,
    childUsdc,
  };
}

function renderChainState(chainState) {
  resetPendingSteps();
  if (chainState.childExists) {
    dom.steps.forEach((_, index) => setStep(index, "done", "已确认"));
    setStatus(
      `链上资助已确认。子任务 ${EXPECTED.predictedChild} 持有精确 1.000000 USDC。`,
      "success",
    );
    dom.start.disabled = true;
    dom.start.textContent = "链上资助已完成";
    return;
  }

  if (chainState.termsPublished) {
    setStep(0, "done", "已确认");
  }
  if (chainState.allowance === EXPECTED.fundingBaseUnits) {
    setStep(1, "done", "已确认");
  }

  setStatus(
    `钱包已连接：${formatUnits(chainState.usdcBalance, 6, 6)} USDC · ${formatUnits(chainState.ethBalance, 18, 6)} ETH。`,
    "success",
  );
  dom.start.disabled = false;
}

async function connectWallet() {
  assert(state.plan, "静态计划尚未通过校验。");
  state.provider = selectProvider();
  const accounts = await request("eth_requestAccounts");
  state.account = normalizeAddress(accounts?.[0]);
  assert(state.account === EXPECTED.account, `请切换到指定钱包：${EXPECTED.account}`);
  await ensureBaseNetwork();
  const chainState = await readChainState();
  dom.connect.textContent = "钱包已连接";
  dom.connect.disabled = true;
  renderChainState(chainState);
}

function nextCallIndex(chainState) {
  if (!chainState.termsPublished) {
    return 0;
  }
  if (chainState.allowance !== EXPECTED.fundingBaseUnits) {
    return 1;
  }
  if (!chainState.childExists) {
    return 2;
  }
  return -1;
}

async function waitForReceipt(transactionHash, timeoutMs = 300_000) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    const receipt = await request("eth_getTransactionReceipt", [transactionHash]);
    if (receipt) {
      assert(receipt.status === "0x1", `交易执行失败：${transactionHash}`);
      return receipt;
    }
    await new Promise((resolve) => window.setTimeout(resolve, 1800));
  }
  throw new Error(`交易仍在等待确认，请在 BaseScan 检查：${transactionHash}`);
}

async function sendPlannedCall(index) {
  const call = state.plan.calls[index];
  await validatePlan(state.plan);
  await ensureBaseNetwork();
  await requireExpectedAccount();
  setStep(index, "active", "钱包确认中");
  setStatus(`第 ${index + 1}/3 步：请在币安钱包核对并确认。`, "working");
  const transactionHash = await request("eth_sendTransaction", [
    {
      from: EXPECTED.account,
      to: call.to,
      data: call.data,
      value: "0x0",
    },
  ]);
  assert(/^0x[0-9a-f]{64}$/i.test(transactionHash), "钱包没有返回有效交易哈希。");
  setStep(index, "active", "链上确认中");
  setStatus(`第 ${index + 1}/3 步已发送：${transactionHash}`, "working");
  await waitForReceipt(transactionHash);
  setStep(index, "done", "已确认");
}

async function startFunding() {
  assert(!state.busy, "交易流程已经在进行。");
  state.busy = true;
  dom.start.disabled = true;
  dom.connect.disabled = true;
  try {
    for (;;) {
      const chainState = await readChainState();
      renderChainState(chainState);
      const index = nextCallIndex(chainState);
      if (index === -1) {
        break;
      }
      await sendPlannedCall(index);
    }
    const finalState = await readChainState();
    renderChainState(finalState);
    assert(finalState.childExists, "三笔交易结束，但子任务尚未在链上确认。");
  } catch (error) {
    const chainState = await readChainState().catch(() => null);
    if (chainState) {
      renderChainState(chainState);
    }
    const active = dom.steps.findIndex((step) => step.dataset.state === "active");
    if (active >= 0) {
      setStep(active, "failed", "已停止");
    }
    setStatus(error?.message || "交易流程已停止。", "error");
    dom.start.disabled = false;
    dom.start.textContent = "从链上状态继续";
  } finally {
    state.busy = false;
  }
}

dom.connect.addEventListener("click", () => {
  connectWallet().catch((error) => {
    setStatus(error?.message || "连接钱包失败。", "error");
  });
});

dom.start.addEventListener("click", () => {
  startFunding().catch((error) => {
    setStatus(error?.message || "交易流程已停止。", "error");
  });
});

loadPlan().catch((error) => {
  dom.planBadge.textContent = "计划校验失败";
  dom.planBadge.dataset.state = "failed";
  dom.connect.disabled = true;
  dom.start.disabled = true;
  setStatus(error?.message || "静态计划校验失败。", "error");
});
