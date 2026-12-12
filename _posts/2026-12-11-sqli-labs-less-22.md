---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-22"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-22"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-22

## 实验模块

模块：SQL注入

场景：编码 Cookie 的双引号上下文

## 漏洞场景

题目名称：Less-22；平台：SQLi-Labs；方向：Web。

Less-22 仍然使用编码 Cookie，但解码后的值先被程序添加双引号。它与 Less-21 的共同点是编码不提供可信性，区别是最终查询的字符串结构。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | Cookie 中的 uname，Base64 解码后使用 |
| 查询上下文 | 解码值由双引号包裹，没有 Less-21 的外层括号 |
| 页面反馈 | 返回账号字段，数据库失败可能显示详细错误。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成本地靶场地址。先用临时账号登录，将服务器设置的 Cookie 保存到临时文件，再用同一份 Cookie 发送普通的页面请求。

```powershell
$labBase = 'http://localhost/sqli-labs'
$labUser = Read-Host "靶场测试用户名"
$labPass = Read-Host "靶场测试密码"
$labCookieJar = [IO.Path]::GetTempFileName()
curl.exe -i -c "$labCookieJar" --data-urlencode "uname=$labUser" --data-urlencode "passwd=$labPass" "$labBase/Less-22/"
curl.exe -i -b "$labCookieJar" "$labBase/Less-22/"
Remove-Item -LiteralPath $labCookieJar
```

2. **服务器返回**

登录成功后可在响应头看到 `Set-Cookie`。`uname` 保存用户名的 Base64 表示。Base64 可用于编码，也可还原为原文。 第二次请求带上服务器签发的 Cookie，匹配记录时正文显示账号字段。去掉 Cookie 访问时，页面回到表单路径。

3. **修复复核**

修复版由服务器会话确定用户 ID，然后将它绑定到查询。

```sql
SELECT username FROM users WHERE id = :session_user_id LIMIT 1;
```

分别检查有效、退出后和缺失会话三种情况。只有有效会话能进入账号页面，响应只显示页面需要的字段。

## 分析与解答

### 1. 为什么不能看到编码就把它当成主要漏洞？

编码本身不是这里的根因。问题是解码后的客户端值被当作 SQL 文本的一部分。

### 2. 和 Less-20 相比多了什么？

多了可逆编码和解码过程，最终仍回到同一个问题：客户端数据如何进入数据库查询。

## 漏洞原理与修复思路

改用服务端会话管理身份；对必要的解码值做严格校验和参数绑定；删除敏感账号字段展示并统一异常响应。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

Less-22 要把编码、引号上下文与身份认证分开理解。三者分别承担不同职责。

## 参考源码

[Less-22/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-22/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-22)
