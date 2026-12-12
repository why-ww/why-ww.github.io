---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-19"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-19"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-19

## 实验模块

模块：SQL注入

场景：Referer 记录与客户端可控信息

## 漏洞场景

题目名称：Less-19；平台：SQLi-Labs；方向：Web。

Less-19 与 Less-18 的代码组织相近，主要变化是记录来源页面的 Referer。这个字段可能缺失，也可能被客户端改变，因此不能用它直接证明用户身份或请求来源可信。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | HTTP 请求头 Referer |
| 查询上下文 | 认证成功后进入 referers 表 INSERT 的单引号字段 |
| 页面反馈 | 成功路径显示来源信息，数据库写入错误可能直接输出。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成本地靶场地址，使用临时测试账号提交正常登录。通过请求头指定普通的 `Referer` 值。

```powershell
$labBase = 'http://localhost/sqli-labs'
$labUser = Read-Host "靶场测试用户名"
$labPass = Read-Host "靶场测试密码"
curl.exe -i -H 'Referer: http://localhost/lab-entry/' --data-urlencode "uname=$labUser" --data-urlencode "passwd=$labPass" "$labBase/Less-19/"
```

2. **服务器返回**

认证成功后走日志写入分支，正文显示 `Your Referer is: http://localhost/lab-entry/`。认证失败不会进入该次日志写入分支。

3. **修复复核**

以下是修复版日志表的示例，把请求头的值作为独立参数写入。

```sql
INSERT INTO request_log (referer) VALUES (:referer);
```

用同一个正常请求核对日志值，再省略 `Referer`，核对缺失值得到一致处理。数据库写入异常只记在服务端，登录响应不展示密码或数据库错误。

## 分析与解答

### 1. Referer 为空是不是恶意请求？

不一定。浏览器隐私策略、跨站策略和客户端实现都可能使其缺失，业务逻辑应能处理这种情况。

### 2. 可以只信任 Referer 来验证身份吗？

不可以。身份授权应依赖可靠的会话与权限检查，来源头最多作为辅助信号。

## 漏洞原理与修复思路

使用参数化日志写入，限定长度并处理缺失字段；展示来源时进行转义；避免在日志中保留不必要的敏感 URL 参数。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

Less-19 把同一个信任边界问题应用到来源日志：来自客户端的数据，进入数据库时仍然必须绑定。

## 参考源码

[Less-19/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-19/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-19)
