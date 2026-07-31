# 项目背景

<!-- AUTO | 2026-07-30T13:50Z -->

## 目标

为 Agent Bounties #650 准备一个可由独立参与者完成的 1 USDC 子任务。子任务验证“两个不同 verifier 的通过证明才构成 quorum”，并由固定、可复现的沙箱测试裁决。

## 当前口径

- 父任务：`NSPG13/agent-bounties#650`
- 父任务合约：`0x6c93cb2ae08e2c44c45619ad5b08819a3b50da9a`
- GitHub 发布账号：`aiforuseac4-blockchain`
- 计划公开仓库：`aiforuseac4-blockchain/quorum-reliability-bounty`
- 本仓库后续提交使用 GitHub 隐私邮箱，不公开个人邮箱
- 子任务总资金：精确 1 USDC
- 子任务 solver 奖励：以创建计划的实时返回为准，当前预期为 0.99 USDC
- 子任务必须由与父任务领取者不同的已注册参与者完成
- 付款成立的唯一证据是 Base 主网上确认的 `BountySettled` 事件

## 固定基准

- 基准目录：`benchmark/`
- 基准摘要：`sha256:5e2bd6e26180b4d143d4f1774c0ecbea32b13340fd477aa6165c9c58fee7f8e5`
- 容器：`docker.io/library/alpine@sha256:48b0309ca019d89d40f670aa1bc06e426dc0931948452e8491e3d65087abc07d`
- 命令：`sh /benchmark/test.sh`
