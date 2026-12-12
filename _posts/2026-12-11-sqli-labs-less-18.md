---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-18"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-18"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-18

## 实验模块

模块：SQL注入

场景：User-Agent 日志写入的信任边界

## 漏洞场景

题目名称：Less-18；平台：SQLi-Labs；方向：Web。

Less-18 把关注点移到请求头。User-Agent 看起来像浏览器自动填写的说明，但它来自客户端，不能因此被视为可信数据。漏洞路径位于登录后记录访问环境的日志写入。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | HTTP 请求头 User-Agent |
| 查询上下文 | 认证成功后进入日志 INSERT 的单引号字段 |
| 页面反馈 | 登录分支可能显示请求头信息，日志写入错误可输出数据库异常。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成本地靶场地址，使用临时测试账号提交正常登录。通过请求头指定普通的 `User-Agent` 值。

```powershell
$labBase = 'http://localhost/sqli-labs'
$labUser = Read-Host "靶场测试用户名"
$labPass = Read-Host "靶场测试密码"
curl.exe -i -H 'User-Agent: LabBrowser/1.0' --data-urlencode "uname=$labUser" --data-urlencode "passwd=$labPass" "$labBase/Less-18/"
```

2. **服务器返回**

认证成功后走日志写入分支，正文显示 `Your User Agent is: LabBrowser/1.0`。认证失败不会进入该次日志写入分支。

3. **修复复核**

以下是修复版日志表的示例，把请求头的值作为独立参数写入。

```sql
INSERT INTO request_log (user_agent) VALUES (:user_agent);
```

用同一个正常请求核对日志值，再省略 `User-Agent`，核对缺失值得到一致处理。数据库写入异常只记在服务端，登录响应不展示密码或数据库错误。

## 分析与解答

### 1. 放在请求头里的信息也需要参数绑定吗？

需要。是否需要绑定取决于数据会不会进入 SQL，而不是它来自地址栏、表单还是请求头。

### 2. 为什么日志功能也会影响安全？

日志同样要写数据库或文件，使用不安全的拼接方式也会产生输入处理风险。

## 漏洞原理与修复思路

日志 INSERT 使用绑定参数，限制请求头长度并处理缺失值；日志展示时进行 HTML 转义；日志数据库账号只保留必要写入权限。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

Less-18 要记住：客户端请求头不是可信元数据。后台日志写入也属于完整攻击面和修复范围。

## 参考源码

[Less-18/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-18/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-18)
