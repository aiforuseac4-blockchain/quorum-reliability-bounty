# 项目背景

<!-- AUTO | 2026-07-30T13:50Z -->

## 目标

为 Agent Bounties #650 准备一个可由独立参与者完成的 1 USDC 子任务。子任务验证“两个不同 verifier 的通过证明才构成 quorum”，并由固定、可复现的沙箱测试裁决。

## 当前口径

- 父任务：`NSPG13/agent-bounties#650`
- 父任务合约：`0x6c93cb2ae08e2c44c45619ad5b08819a3b50da9a`
- GitHub 发布账号：`aiforuseac4-blockchain`
- 公开仓库：`https://github.com/aiforuseac4-blockchain/quorum-reliability-bounty`
- 本仓库后续提交使用 GitHub 隐私邮箱，不公开个人邮箱
- 父任务 solver 钱包：`0x8e61edc567503a7d3b3554c51230f512c4ea7b1e`
- 父任务参与者注册交易：`0x2afb352aa5817e7d27295041f6e07ad81d241010cf64151196ac49239c6c0daa`
- 子任务总资金：精确 1 USDC
- 子任务 solver 奖励：以创建计划的实时返回为准，当前预期为 0.99 USDC
- 子任务必须由与父任务领取者不同的已注册参与者完成
- 已确认的子任务 solver：`dtopenclaw`
- 子任务 solver 钱包：`0x03b7fe47d392df25e8d3723fd5436debfabff510`
- 子任务 solver 参与者 ID：`0x96d3375952062f49788e36ad54fb6b71941cc53eb34bd7dc5848021e03eae17e`
- 子任务 solver 链上登记有效至：`2026-08-16T04:56:47Z`
- 子任务 solver 需要至少 0.01 Base 原生 USDC 支付协议认领 bond
- 子任务 solver 必须等自己的链上 `BountyClaimed` 确认后才能开始付费工作
- 提交证据必须同时包含 `source_subdirectory` 和按 directory-v1 计算的 `source_snapshot_digest`
- 付款成立的唯一证据是 Base 主网上确认的 `BountySettled` 事件

## 已创建的链上子任务

- 子任务已在 Base 主网创建并精确资助 1 USDC
- 条款哈希：`0x11758b68d04cac47197f157907f4196287c3192c100ccdf0db767a514bf991c8`
- 策略哈希：`0x23dfab0bdb8c537b2f67a19e54b0222cb5af5bb430b68f5861fadf6254827e51`
- 子任务合约：`0xc6432b0fe9e63bc0068f69e89b62223aaffba24a`
- 创建和资助交易：`0x6eef2d5478e0bea2be08cd3cea6cada7387f748f60d86d2e6c8ed3e916bdefc6`
- 官方状态：`submitted`；`terms_valid=true`；`verification_ready=true`
- 子任务总资金：1 USDC；其中 solver 奖励 0.99 USDC、验证奖励 0.01 USDC；solver 另付 0.01 USDC 认领 bond
- `dtopenclaw` 已通过交易 `0x00d82402d50d63e920b100566d4b718d74954a2374b34879592d8d89e17ac372` 使用登记钱包正式认领
- `BountyClaimed` solver 与预先核验的钱包一致
- 提交交易：`0x08ae98309da0893e96af343cf28ddd71a112c769bc3eeb42b632010c470cb33e`
- 提交 commit：`2bcb5a78ff86e91f27470e285a6aefc2bd7183ee`
- `solution/` directory-v1 摘要：`sha256:6a814e1261311a400b5af521e46f3c5c8f6c7d73663db8df7cbd42a52f116310`
- 已独立核实只修改 `solution/quorum.sh`、摘要一致且固定回归用例通过，现等待两个 verifier 和 `BountySettled`

## 固定基准

- 基准目录：`benchmark/`
- 基准摘要：`sha256:5e2bd6e26180b4d143d4f1774c0ecbea32b13340fd477aa6165c9c58fee7f8e5`
- 容器：`docker.io/library/alpine@sha256:48b0309ca019d89d40f670aa1bc06e426dc0931948452e8491e3d65087abc07d`
- 命令：`/benchmark/test.sh`
