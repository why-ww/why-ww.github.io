---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-11"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-11"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-11

## 实验模块

模块：SQL注入

场景：POST 登录表单的数据流

## 漏洞场景

题目名称：Less-11；平台：SQLi-Labs；方向：Web。

Less-11 把入口从地址栏移到登录表单。POST 改变的是数据运输位置，不会自动改变 SQL 的安全性；后端依然可能把请求字段拼进数据库查询。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | POST 表单字段 uname、passwd |
| 查询上下文 | 两个字段分别进入单引号字符串 |
| 页面反馈 | 成功时显示用户名和密码，失败时输出数据库错误。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成本地靶场地址，使用你已有的临时测试账号。示例中 `lab-wrong-password` 要与该账号的密码不同。 两次请求都使用 `POST`，提交表单字段 `uname` 和 `passwd`。

```powershell
$labBase = 'http://localhost/sqli-labs'
$labUser = Read-Host "靶场测试用户名"
$labPass = Read-Host "靶场测试密码"
curl.exe -i --data-urlencode "uname=$labUser" --data-urlencode "passwd=$labPass" "$labBase/Less-11/"
curl.exe -i --data-urlencode "uname=$labUser" --data-urlencode "passwd=lab-wrong-password" "$labBase/Less-11/"
```

2. **服务器返回**

正确密码进入成功分支，出现成功图片和账号字段。错误密码返回失败图片，查询若发生数据库异常，失败路径还会输出错误详情。

3. **修复复核**

以下查询用于已迁移为密码哈希的修复版，把用户名绑定到 `:username`。

```sql
SELECT id, password_hash FROM users WHERE username = :username LIMIT 1;
```

上线前改为按绑定的用户名取密码哈希，再用 `password_verify()` 校验。核对页面和日志均无明文密码。

## 分析与解答

### 1. POST 比 GET 更能防注入吗？

不能。HTTP 方法决定参数放在哪里，参数绑定决定输入会不会被解释为 SQL 结构。

### 2. 登录查询应该直接比较明文密码吗？

真实应用应存储密码哈希，先按用户名查询账号，再使用专门的密码验证函数检查输入。

## 漏洞原理与修复思路

用户名查询采用参数绑定，密码使用安全哈希与验证函数；统一认证失败提示；不要在响应或日志中记录明文密码。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

Less-11 的新知识是请求体入口。安全检查要跟着数据走，而不是只盯地址栏。

## 参考源码

[Less-11/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-11/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-11)
