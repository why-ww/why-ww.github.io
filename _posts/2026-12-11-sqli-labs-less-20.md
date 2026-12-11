---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-20"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-20"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-20

## 实验模块

模块：SQL注入

场景：Cookie 登录状态与查询入口

## 漏洞场景

题目名称：Less-20；平台：SQLi-Labs；方向：Web。

Less-20 的关键在于有无 Cookie 会选择不同代码分支。登录表单对字段做了处理，不代表后续读取 Cookie 的查询也安全。浏览器保存的内容仍属于客户端输入。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | Cookie 中的 uname |
| 查询上下文 | Cookie 值直接进入用户名查询的单引号字符串 |
| 页面反馈 | Cookie 分支显示账号字段并可能输出数据库错误；无 Cookie 时进入登录表单路径。 |
| 文章依据 | 上游源码分析；不代表本地实操验收 |

## 测试过程

以下按代码审查与修复复核顺序整理；页面行为来自源码分支分析，复核步骤不记为已执行结果。

1. 先划分没有 uname Cookie 与已有 Cookie 的两条路径。否则容易一直分析登录表单而漏掉实际的数据入口。

2. 检查登录成功后设置 Cookie 的代码，再检查下次请求读取它的位置，连接起跨请求的数据流。

3. 审查 Cookie 查询，确认它没有复用前面表单字段的安全处理，而是直接进入 SQL 字符串。

4. 修复复核检查有效、过期和缺失会话，不以可改写的用户名 Cookie 作为身份凭据。

## 分析与解答

### 1. Cookie 最初由服务器设置，为什么还不可信？

它随后保存在客户端，并在请求中回传。客户端能够影响回传内容，因此服务器必须重新验证其用途和真实性。

### 2. 设置 HttpOnly 就能防 SQL 注入吗？

不能。它限制浏览器脚本访问 Cookie，不会把服务器上的 SQL 拼接变成参数化查询。

## 漏洞原理与修复思路

使用不可预测的会话标识并在服务器端保存身份关联；数据库访问始终绑定参数；配置适当的 Cookie 安全属性。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

Less-20 的重点是分支切换和跨请求信任。表单安全并不自动覆盖 Cookie 查询。

## 参考源码

[Less-20/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-20/index.php)

本文依据上述固定提交版本整理。不同 PHP、MySQL 版本或靶场修改版可能有差异，应以实际部署源码和配置为准。

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-20)
