---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-12"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-12"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-12

## 实验模块

模块：SQL注入

场景：POST 表单的双引号与括号

## 漏洞场景

题目名称：Less-12；平台：SQLi-Labs；方向：Web。

Less-12 与 Less-11 同属登录表单，但字段先被添加双引号，然后放入括号。输入载体相同，不意味着内部查询的结构完全一致。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | POST 表单字段 uname、passwd |
| 查询上下文 | 每个字段由双引号包裹，外层另有括号 |
| 页面反馈 | 成功分支显示字段，失败分支显示数据库错误。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成本地靶场地址，使用你已有的临时测试账号。示例中 `lab-wrong-password` 要与该账号的密码不同。 两次请求都使用 `POST`，提交表单字段 `uname` 和 `passwd`。

```powershell
$labBase = 'http://localhost/sqli-labs'
$labUser = Read-Host "靶场测试用户名"
$labPass = Read-Host "靶场测试密码"
curl.exe -i --data-urlencode "uname=$labUser" --data-urlencode "passwd=$labPass" "$labBase/Less-12/"
curl.exe -i --data-urlencode "uname=$labUser" --data-urlencode "passwd=lab-wrong-password" "$labBase/Less-12/"
```

2. **服务器返回**

正确密码出现成功图片和账号字段，错误密码出现失败图片；数据库错误可能出现在失败路径。

3. **修复复核**

以下查询用于已迁移为密码哈希的修复版，把用户名绑定到 `:username`。

```sql
SELECT id, password_hash FROM users WHERE username = :username LIMIT 1;
```

撤掉输入值周围的手工定界，使用占位符。检查正确和错误密码两条分支，确认内容不包含密码和内部异常。

## 分析与解答

### 1. 括号是不是一种过滤措施？

不是。括号只影响表达式组织，不能使拼接进来的文本自动变成安全数据。

### 2. 为什么要同时检查两个字段？

两个字段都来自客户端，也都进入查询。只保护其中一个会留下另一条不安全数据流。

## 漏洞原理与修复思路

用固定 SQL 模板和绑定参数替换两处字符串拼接；密码改用哈希验证；关闭原始数据库错误回显。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

本关把 POST、双引号和括号放到同一场景。每一层都应从源码确认，不能只记一个固定形式。

## 参考源码

[Less-12/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-12/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-12)
