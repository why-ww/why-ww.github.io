---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-3"
date: 2026-12-01
completed: true
module: "SQL注入"
sqli_lab: "less-3"
deployment: "local"
environment_status: "verified"
---

# SQLi-Labs Lab - Less-3

## 实验模块

模块：SQL注入

场景：GET - Error Based - Single Quotes with Parentheses

## 漏洞场景

题目名称：Less-3；平台：SQLi-Labs；方向：Web。

入口仍是 GET 参数 <code>id</code>。与 Less-1、Less-2 相比，本关后台把输入放在单引号和圆括号里面，可简化为 <code>WHERE id=('$id')</code>。所以先关闭单引号和括号，才可以接后续 SQL。

## 测试过程

1. 用普通 <code>id</code> 观察页面返回用户信息，再通过输入引号和括号比较页面变化。确认本关需要在数字后写 <code>')</code>：单引号结束字符串，右括号结束原来的括号。<code>--+</code> 将后端剩余内容注释掉。

~~~text
?id=1')--+
~~~

2. 用 <code>ORDER BY</code> 检查列数。第 3 列仍可用，检查第 4 列时出现错误，因此后续联合查询按 3 列书写。

~~~text
?id=1') ORDER BY 3--+
?id=1') ORDER BY 4--+
~~~

3. 先用数字占位寻找页面回显位置。原查询使用不存在的 <code>-1</code>，让新增的查询行出现在页面上；第 2 列显示在 “Your Login name”，第 3 列显示在 “Your Password”。

~~~text
?id=-1') UNION SELECT 1,2,3--+
~~~

4. 继续查看本地靶场数据库结构。查询表名时，页面曾在用户名位置显示 <code>emails</code>，密码位置仍为 <code>3</code>；查询 users 表字段时，页面先后显示 <code>id</code>、<code>username</code> 等字段名。这里的 <code>3</code> 只是人为写入的占位数字，不是用户密码。以下语句说明当时查看字段的思路：

~~~text
?id=-1') UNION SELECT 1,column_name,3 FROM information_schema.columns WHERE table_schema=database() AND table_name='users'--+
~~~

5. 已确认 users 表含有 <code>username</code> 和 <code>password</code> 字段，改为读取数据。页面实际返回 “Your Login name:Dumb” 和 “Your Password:Dumb”，说明第 2、3 列已经显示 users 表中的一组用户名和密码。本关到此完成，不需要继续逐条查询其他账号。

~~~text
?id=-1') UNION SELECT 1,username,password FROM users--+
~~~

## 分析与解答

### 1. <code>')</code> 就是联合查询吗？

不是。<code>')</code> 只负责把原 SQL 中包住输入的单引号和括号关闭。真正把两份查询结果按行接起来的是 <code>UNION SELECT</code>。关好原查询后，才能接入这一段。

### 2. 前两关为什么不用 <code>')</code>？

Less-1 的形式是 <code>id='$id'</code>，只要结束单引号；Less-2 的形式是 <code>id=$id</code>，不用闭合符号；Less-3 的形式是 <code>id=('$id')</code>，两者都要关闭。三个关卡都可以使用联合查询，区别在于输入怎样被原程序包住。

### 3. 为什么要让原查询查不到记录？是否必须用 UNION？

页面一般只显示第一条结果。使用 <code>-1</code> 避免原查询的用户记录挡住新增的查询行，方便看见 UNION 的结果。<code>-1</code> 并非语法要求；如果只是判断是否存在注入，也可以先比较真假条件的页面差异。这里选择 UNION，是因为页面能直接显示所查询的数据。

### 4. 为什么不能把页面上的 3 当成密码？

在字段名查询中，第三列写的就是固定数字 <code>3</code>，页面照样显示它。只有把第三列改为 <code>password</code>，显示出的值才是 users 表对应记录的密码。

## 漏洞原理与修复思路

本关查询可简化为：

~~~sql
SELECT * FROM users WHERE id=('$id') LIMIT 0,1;
~~~

用户输入直接拼进 SQL 字符串。<code>-1')</code> 结束原有条件，<code>UNION SELECT</code> 添加第二份查询，<code>--+</code> 注释剩余的单引号、括号和限制语句。应使用预处理语句绑定整数参数、验证输入范围，并关闭生产环境中的数据库错误回显。

## 学习总结

Less-3 的新知识是同时闭合单引号与括号。联合查询本身与前两关的思路相同：确认列数、找到回显位置，再读取需要的数据。记住分工：闭合符号负责接入，<code>UNION SELECT</code> 负责追加查询，<code>-1</code> 负责让追加结果更容易被页面显示。
