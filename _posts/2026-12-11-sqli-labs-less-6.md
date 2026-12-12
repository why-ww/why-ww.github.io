---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-6"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-6"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-6

## 实验模块

模块：SQL注入

场景：双引号上下文中的错误回显

## 漏洞场景

题目名称：Less-6；平台：SQLi-Labs；方向：Web。

Less-6 与 Less-5 的展示方式基本相同，但后端先用双引号包住 id。它同时提醒两个问题：引号类型必须从实际代码确认，错误回显也必须与正常数据回显分开判断。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | GET 参数 id |
| 查询上下文 | 双引号字符串，没有 Less-4 的外层括号 |
| 页面反馈 | 成功分支只显示固定文字；失败分支输出数据库错误。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成你的本地靶场地址。用已知存在的测试编号替换 `1`，用已知未占用的编号替换 `999999`。

```powershell
$labBase = 'http://localhost/sqli-labs'
curl.exe -i "$labBase/Less-6/?id=1"
curl.exe -i "$labBase/Less-6/?id=999999"
```

2. **服务器返回**

有结果时返回 `You are in...........`；没有结果时不显示这行文字。查询异常会走详细错误输出分支。

与 Less-5 的正常页面反馈相同。修复时两关都可以使用同一个不手动加引号的查询模板。

3. **修复复核**

在修复版本中，把编号验证为整数，再绑定到 `:id`。

```sql
SELECT 1 FROM users WHERE id = :id LIMIT 1;
```

把 `abc` 交给修复后的输入校验，确认它不会进入数据库；正常编号仍按有无记录显示对应状态。

## 分析与解答

### 1. 为什么不能只看 SQL 那一行？

变量可能已在前面被加引号、解码或过滤。只有把变量来源和加工过程连起来，才能理解最终上下文。

### 2. 这关和上一关的主要差异是什么？

输入的字符串定界符改变了；缺少正常列值回显、仍有数据库错误回显这两个特点没有改变。

## 漏洞原理与修复思路

让 SQL 模板使用占位符，取消手动添加引号的做法。数据库模式应明确配置，异常统一处理。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

判断上下文要追踪变量的全部加工过程。Less-6 把这一点与错误信息泄露联系起来。

## 参考源码

[Less-6/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-6/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-6)
