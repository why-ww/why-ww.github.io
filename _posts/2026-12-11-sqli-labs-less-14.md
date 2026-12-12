---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-14"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-14"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-14

## 实验模块

模块：SQL注入

场景：无外层括号的 POST 双引号场景

## 漏洞场景

题目名称：Less-14；平台：SQLi-Labs；方向：Web。

Less-14 容易与 Less-12 混淆，因为两者都先给变量添加双引号。上游源码显示，本关的查询模板没有再把每个变量放入括号，这是需要明确记录的差异。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | POST 表单字段 uname、passwd |
| 查询上下文 | 双引号字符串；查询条件没有 Less-12 的外层括号 |
| 页面反馈 | 不直接展示用户名密码，失败分支仍输出数据库错误。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成本地靶场地址，使用你已有的临时测试账号。示例中 `lab-wrong-password` 要与该账号的密码不同。 两次请求都使用 `POST`，提交表单字段 `uname` 和 `passwd`。

```powershell
$labBase = 'http://localhost/sqli-labs'
$labUser = Read-Host "靶场测试用户名"
$labPass = Read-Host "靶场测试密码"
curl.exe -i --data-urlencode "uname=$labUser" --data-urlencode "passwd=$labPass" "$labBase/Less-14/"
curl.exe -i --data-urlencode "uname=$labUser" --data-urlencode "passwd=lab-wrong-password" "$labBase/Less-14/"
```

2. **服务器返回**

成功和失败使用不同图片，不展示正常查询列。实际数据库异常会在失败路径显示。

3. **修复复核**

以下查询用于已迁移为密码哈希的修复版，把用户名绑定到 `:username`。

```sql
SELECT id, password_hash FROM users WHERE username = :username LIMIT 1;
```

使用占位符后，分别用正确密码、错误密码以及缺少密码的表单验证，确认失败不带数据库细节。

## 分析与解答

### 1. 为什么题解里的括号描述可能不准确？

不同资料可能混用关卡或版本。最可靠的做法是标明源码版本，并把变量加工与查询模板一起核对。

### 2. 它与 Less-13 的联系是什么？

都不直接显示结果字段、仍可能显示错误，但本关是双引号且没有前一关的外层括号。

## 漏洞原理与修复思路

删除手工给变量添加引号的拼接方式，改用占位符与绑定参数；完善密码存储和错误处理。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

Less-14 的重点是准确区分双引号与括号。相似标题不能代替源码证据。

## 参考源码

[Less-14/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-14/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-14)
