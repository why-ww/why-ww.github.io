---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-15"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-15"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-15

## 实验模块

模块：SQL注入

场景：登录表单中的布尔反馈

## 漏洞场景

题目名称：Less-15；平台：SQLi-Labs；方向：Web。

Less-15 不再直接显示数据库列值或错误，但登录成功与失败仍有不同页面表现。对于初学者，重要的是看到这些页面元素其实对应后端的条件分支。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | POST 表单字段 uname、passwd |
| 查询上下文 | 单引号字符串 |
| 页面反馈 | 成功与失败使用不同页面图片，用户名密码和数据库错误输出均被注释。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成本地靶场地址，使用你已有的临时测试账号。示例中 `lab-wrong-password` 要与该账号的密码不同。 两次请求都使用 `POST`，提交表单字段 `uname` 和 `passwd`。

```powershell
$labBase = 'http://localhost/sqli-labs'
$labUser = Read-Host "靶场测试用户名"
$labPass = Read-Host "靶场测试密码"
curl.exe -i --data-urlencode "uname=$labUser" --data-urlencode "passwd=$labPass" "$labBase/Less-15/"
curl.exe -i --data-urlencode "uname=$labUser" --data-urlencode "passwd=lab-wrong-password" "$labBase/Less-15/"
```

2. **服务器返回**

主页面以成功图片和失败图片区分登录状态，正文没有展示用户名、密码或数据库异常。

3. **修复复核**

以下查询用于已迁移为密码哈希的修复版，把用户名绑定到 `:username`。

```sql
SELECT id, password_hash FROM users WHERE username = :username LIMIT 1;
```

复核正确密码通过、错误密码无会话。检查登录成功由密码哈希校验决定，页面图片只负责展示。

## 分析与解答

### 1. 成功和失败图片不同就是漏洞吗？

不是。认证系统正常需要返回结果。风险在于不安全的查询构建可能让这种差异变成推断数据库行为的信号。

### 2. 隐藏错误为什么不够？

它只减少一种输出信息，输入到 SQL 的拼接路径仍然存在。

## 漏洞原理与修复思路

参数化账号查询，使用密码哈希验证；根据业务需求统一失败提示并限制异常认证尝试。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

Less-15 表明布尔反馈也可以藏在图片和页面布局里。修复重点仍是输入与 SQL 结构分离。

## 参考源码

[Less-15/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-15/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-15)
