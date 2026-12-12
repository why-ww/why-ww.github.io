---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-4"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-4"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-4

## 实验模块

模块：SQL注入

场景：双引号与括号上下文

## 漏洞场景

题目名称：Less-4；平台：SQLi-Labs；方向：Web。

Less-3 的输入被单引号和括号包住；Less-4 保留括号，却把里面的字符串定界符换成双引号。变化虽小，但说明不能只记上一关的符号，必须看输入在查询中处于什么位置。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | GET 参数 id |
| 查询上下文 | 双引号字符串，外层另有一对圆括号 |
| 页面反馈 | 成功分支显示用户名和密码，失败分支输出数据库错误。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成你的本地靶场地址。用已知存在的测试编号替换 `1`，用已知未占用的编号替换 `999999`。

```powershell
$labBase = 'http://localhost/sqli-labs'
curl.exe -i "$labBase/Less-4/?id=1"
curl.exe -i "$labBase/Less-4/?id=999999"
```

2. **服务器返回**

查到记录时返回 `Your Login name:` 和 `Your Password:`，内容取自匹配行。未匹配时这两项不出现。

对照 Less-3：本关的正常结果仍然回显账号字段。引号类型的区别来自查询写法，单凭正常响应看不出来。

3. **修复复核**

在修复版本中，把编号验证为整数，再绑定到 `:id`。

```sql
SELECT username FROM users WHERE id = :id LIMIT 1;
```

用正常编号、空编号和普通文本 `abc` 复核。正常请求只返回页面需要的用户名，空编号和文本在查询前被拒绝。

## 分析与解答

### 1. 这里的“拼接”是什么意思？

就是程序把固定 SQL 文本和输入值连成一个字符串，再把整个字符串交给数据库。数据库无法知道其中哪些字符本来只想作为数据。

### 2. 双引号永远能表示 SQL 字符串吗？

不能这样推广。这里按原始靶场使用的 MySQL 配置解释；SQL 模式会影响双引号含义，其他数据库的规则也可能不同。

## 漏洞原理与修复思路

id 应先按业务要求验证为整数，再通过参数绑定传给查询。查询只选择页面需要的字段，不应把密码作为展示内容。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

本关重点是区分引号与括号：它们分别决定字符串和表达式的边界。能够显示结果不代表输入已经安全。

## 参考源码

[Less-4/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-4/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-4)
