---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-21"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-21"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-21

## 实验模块

模块：SQL注入

场景：Base64 Cookie 与解码后的数据

## 漏洞场景

题目名称：Less-21；平台：SQLi-Labs；方向：Web。

Less-21 在 Cookie 场景中加入 Base64 编码。编码改变外观，不改变内容来源。真正需要审查的是解码后的值怎样进入查询，而不是浏览器里那串字符看起来是否陌生。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | Cookie 中的 uname，先进行 Base64 解码 |
| 查询上下文 | 解码结果进入单引号字符串，外层还有括号 |
| 页面反馈 | Cookie 查询分支显示账号字段，失败时可能返回数据库错误。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成本地靶场地址。先用临时账号登录，将服务器设置的 Cookie 保存到临时文件，再用同一份 Cookie 发送普通的页面请求。

```powershell
$labBase = 'http://localhost/sqli-labs'
$labUser = Read-Host "靶场测试用户名"
$labPass = Read-Host "靶场测试密码"
$labCookieJar = [IO.Path]::GetTempFileName()
curl.exe -i -c "$labCookieJar" --data-urlencode "uname=$labUser" --data-urlencode "passwd=$labPass" "$labBase/Less-21/"
curl.exe -i -b "$labCookieJar" "$labBase/Less-21/"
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

### 1. Base64 是加密吗？

不是。它不提供保密性，也不证明内容未被改动。

### 2. 先过滤再解码会有什么问题？

前后处理的对象不同，过滤看到的字符串未必等于数据库最终收到的值。因此应明确解码顺序，并对最终值做类型校验和参数绑定。

## 漏洞原理与修复思路

优先改用服务端会话；若业务确需编码字段，严格解码并限制解码后长度，随后以绑定参数使用该值。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

Less-21 的核心是审查解码后的数据流。编码层不能替代输入校验、身份验证或参数绑定。

## 参考源码

[Less-21/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-21/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-21)
