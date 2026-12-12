---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-7"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-7"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-7

## 实验模块

模块：SQL注入

场景：数据库文件权限与影响边界

## 漏洞场景

题目名称：Less-7；平台：SQLi-Labs；方向：Web。

Less-7 将讨论从数据库查询扩展到数据库服务的文件访问权限。页面提示只是题目方向，不能据此认定当前机器一定允许数据库写文件，更不能把数据库权限与网站进程权限混为一谈。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | GET 参数 id |
| 查询上下文 | 单引号字符串，外层两对圆括号 |
| 页面反馈 | 成功时提示文件输出主题；失败时给出固定错误文字，不输出原始数据库异常。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成你的本地靶场地址。用已知存在的测试编号替换 `1`，用已知未占用的编号替换 `999999`。

```powershell
$labBase = 'http://localhost/sqli-labs'
curl.exe -i "$labBase/Less-7/?id=1"
curl.exe -i "$labBase/Less-7/?id=999999"
```

2. **服务器返回**

查到记录时出现本关固定的成功提示。没有记录时也可能看到 `You have an error in your SQL syntax`，因为这段文字由页面失败分支固定输出。

失败提示无法区分无结果和实际数据库异常。

3. **修复复核**

在修复版本中，把编号验证为整数，再绑定到 `:id`。

```sql
SELECT 1 FROM users WHERE id = :id LIMIT 1;
```

用应用数据库账号执行 `SHOW GRANTS;`，核对权限中没有 `FILE`，然后提交正常编号确认查询功能仍可用。

## 分析与解答

### 1. 页面提到文件输出，为什么不一定能写文件？

功能是否可用还受数据库授权、目录限制和操作系统权限约束。题目提示不是本地环境的权限证明。

### 2. 限制文件权限以后，注入就修好了吗？

没有。它能缩小影响范围，但输入直接进入 SQL 的根因仍需参数绑定修复。

## 漏洞原理与修复思路

使用参数化查询；收紧数据库文件权限和文件目录策略；采用独立低权限服务账号；避免数据库可写目录与 Web 可执行目录重叠。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

本关要理解的是权限叠加如何放大风险。查询结构、数据库授权和操作系统权限应分别审查。

## 参考源码

[Less-7/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-7/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-7)
