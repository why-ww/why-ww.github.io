---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-13"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-13"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-13

## 实验模块

模块：SQL注入

场景：POST 中的固定反馈与错误通道

## 漏洞场景

题目名称：Less-13；平台：SQLi-Labs；方向：Web。

Less-13 的登录表单仍然执行数据库查询，但不再直接打印用户名和密码。与 Less-12 相比，字符串上下文和输出通道都发生了变化。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | POST 表单字段 uname、passwd |
| 查询上下文 | 单引号字符串，外层有括号 |
| 页面反馈 | 正常字段回显被注释，保留成功与失败页面，以及失败分支的数据库错误。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成本地靶场地址，使用你已有的临时测试账号。示例中 `lab-wrong-password` 要与该账号的密码不同。 两次请求都使用 `POST`，提交表单字段 `uname` 和 `passwd`。

```powershell
$labBase = 'http://localhost/sqli-labs'
$labUser = Read-Host "靶场测试用户名"
$labPass = Read-Host "靶场测试密码"
curl.exe -i --data-urlencode "uname=$labUser" --data-urlencode "passwd=$labPass" "$labBase/Less-13/"
curl.exe -i --data-urlencode "uname=$labUser" --data-urlencode "passwd=lab-wrong-password" "$labBase/Less-13/"
```

2. **服务器返回**

正确与错误密码分别走不同的图片分支。正常成功响应不显示数据列，失败分支仍会输出实际发生的数据库错误。

3. **修复复核**

以下查询用于已迁移为密码哈希的修复版，把用户名绑定到 `:username`。

```sql
SELECT id, password_hash FROM users WHERE username = :username LIMIT 1;
```

用单条固定查询按用户名取密码哈希。用查询异常的测试替身确认页面只返回通用错误。

## 分析与解答

### 1. 没有用户名回显，还能有信息泄露吗？

可以。数据库错误、认证状态差异及响应时间都可能包含额外信息，需分别评估。

### 2. 为什么不能直接照搬上一关结论？

本关使用单引号而非双引号，并且不直接输出结果字段。相同表单不保证相同查询和展示逻辑。

## 漏洞原理与修复思路

全部输入进入绑定参数；认证错误使用统一提示；数据库异常写入受控日志；使用密码哈希验证替代明文比较。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

Less-13 要同时观察输入上下文与异常通道。输出少了，并不表示拼接风险消失。

## 参考源码

[Less-13/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-13/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-13)
