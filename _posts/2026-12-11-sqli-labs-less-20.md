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

## 测试过程

1. **发送的请求**

把 `$labBase` 改成本地靶场地址。先用临时账号登录，将服务器设置的 Cookie 保存到临时文件，再用同一份 Cookie 发送普通的页面请求。

```powershell
$labBase = 'http://localhost/sqli-labs'
$labUser = Read-Host "靶场测试用户名"
$labPass = Read-Host "靶场测试密码"
$labCookieJar = [IO.Path]::GetTempFileName()
curl.exe -i -c "$labCookieJar" --data-urlencode "uname=$labUser" --data-urlencode "passwd=$labPass" "$labBase/Less-20/"
curl.exe -i -b "$labCookieJar" "$labBase/Less-20/"
Remove-Item -LiteralPath $labCookieJar
```

2. **服务器返回**

登录成功后可在响应头看到 `Set-Cookie`。`uname` 保存用户名的普通文本表示。 第二次请求带上服务器签发的 Cookie，匹配记录时正文显示账号字段。去掉 Cookie 访问时，页面回到表单路径。

3. **修复复核**

修复版由服务器会话确定用户 ID，然后将它绑定到查询。

```sql
SELECT username FROM users WHERE id = :session_user_id LIMIT 1;
```

分别检查有效、退出后和缺失会话三种情况。只有有效会话能进入账号页面，响应只显示页面需要的字段。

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

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-20)
