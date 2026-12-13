---
layout: ai-overview
title: 学习总览
ai_section: overview
permalink: /lab/
sitemap: false
---
{% include ai-learning-summary.html %}
<div class="ai-lab ov-board" data-ui-version="overview-reference-v4" data-progress-version="linked-v1">
  <section class="ov-status ov-panel" aria-label="学习状态">
    <div><span class="ov-label">当前阶段</span><h1>深入理解 AI Agent</h1><p>v3.1 · 读原理，复现官方实验，再独立实现。</p></div>
    <div><span class="ov-label">下一步</span>{% if next_experiment %}<a class="ov-next" href="{{ '/lab/roadmap/' | relative_url }}#{{ next_experiment.anchor }}">第 {{ next_experiment.chapter }} 章 · 练习 {{ next_experiment.number }}</a><p>{{ next_experiment.title }}</p>{% else %}<a class="ov-next" href="{{ '/lab/roadmap/' | relative_url }}#projects">个人练习已完成</a><p>回看各章验收记录</p>{% endif %}</div>
    <div><span class="ov-label">个人练习进度</span><div class="ov-progress-row"><span class="ov-progress-track"><i style="width:{{ experiments_percent }}%"></i></span><strong>{{ experiments_percent }}%</strong></div><p>已完成 {{ experiments_completed }} / {{ experiments_total }} 个练习</p></div>
    <div><span class="ov-label">个人练习数</span><strong class="ov-project-count">{{ experiments_completed }} / {{ experiments_total }}</strong><p>{{ experiments_active }} 个进行中 · {{ experiments_pending }} 个待开始</p></div>
  </section>
  <section class="study-strip" aria-label="分项进度">
    <a href="{{ '/lab/roadmap/' | relative_url }}#experiments">官方精选实验 <strong>{{ official_done_total }} / {{ official_total }} 已复现</strong></a>
    <a href="{{ '/lab/roadmap/' | relative_url }}#mastery">章节自评 <strong>{{ assessed }} / 10　·　Lv.3 及以上 {{ mastered }} 章</strong></a>
    <a href="{{ '/lab/python/' | relative_url }}">补充学习 <strong>Python 基础 →</strong></a>
    <a href="{{ '/lab/research/' | relative_url }}">独立项目 <strong>竞赛与研究 →</strong></a>
  </section>
  <section class="ov-courses" aria-label="学习课程">{% for stage in site.data.ai_learning.stages %}
    <article class="ov-course ov-panel{% if forloop.first %} is-active{% endif %}" data-search="{{ stage.title }} {{ stage.topics | join: ' ' }}">
      <div class="ov-course-top"><span>{% if forloop.first %}主线教材{% elsif stage.id == "cs146s" %}开发时选学{% else %}部署时选读{% endif %} · {{ stage.number }}</span><span class="ov-course-state"><i></i>{% if stage.id == "agent" and experiments_completed == experiments_total %}个人练习完成{% elsif stage.id == "agent" and experiments_completed > 0 %}学习中{% elsif stage.id == "agent" and experiments_active > 0 %}学习中{% else %}{{ stage.status }}{% endif %}</span></div>
      <h2><a href="{{ '/lab/roadmap/' | relative_url }}#{{ stage.id }}">{{ stage.title }}</a></h2>
      <p class="ov-course-description">{{ stage.description }}</p>
      <div class="ov-course-meta"><span><svg><use href="#i-book"/></svg> {{ stage.modules.size }} 个学习单元</span><span><svg><use href="#i-file"/></svg> {{ stage.topics.size }} 个核心主题</span><span><svg><use href="#i-target"/></svg> {% if forloop.first %}{{ experiments_total }} 个练习{% else %}按需选读{% endif %}</span></div>
      <h3>核心主题</h3><div class="ov-tags">{% for topic in stage.topics %}<a href="{{ '/lab/roadmap/' | relative_url }}#{{ stage.id }}">{{ topic }}</a>{% endfor %}</div>
      <div class="ov-course-source" id="source-{{ stage.id }}"><span>课程来源</span>{% include ai-source-link.html stage=stage %}</div>
    </article>{% endfor %}
  </section>
  <section class="ov-concepts ov-panel" id="knowledge"><div class="ov-concept-heading"><h2>Agent 基本功</h2><p>从一轮调用到可复现的对照实验</p></div><a href="{{ '/lab/roadmap/' | relative_url }}#chapter-1" class="ov-concept"><svg><use href="#i-file"/></svg><div><h3>Loop <span>执行循环</span></h3><p>追踪每轮输入、工具结果和停止原因</p></div></a><span class="ov-flow-arrow">→</span><a href="{{ '/lab/roadmap/' | relative_url }}#chapter-4" class="ov-concept"><svg><use href="#i-memory"/></svg><div><h3>Tools <span>工具调用</span></h3><p>校验参数并把结果送回下一轮</p></div></a><span class="ov-flow-arrow">→</span><a href="{{ '/lab/roadmap/' | relative_url }}#chapter-7" class="ov-concept"><svg><use href="#i-tools"/></svg><div><h3>Eval <span>效果评估</span></h3><p>对比答对题数、证据引用和运行成本</p></div></a></section>
  <div class="ov-bottom">
    <section class="ov-panel ov-logs" id="learning-log"><div class="ov-section-heading"><h2>学习日志</h2><label for="ov-log-filter" class="ov-filter"><select id="ov-log-filter"><option value="0">全部记录</option><option value="7">最近 7 天</option><option value="30">最近 30 天</option></select></label></div><div class="ov-log-scroll"><table class="ov-log-table"><thead><tr><th>日期</th><th>类型</th><th>标题</th><th>摘要</th></tr></thead><tbody>{% for post in ai_posts limit:7 %}<tr data-log-date="{{ post.date | date_to_xmlschema }}" data-search="{{ post.title | escape }}"><td>{{ post.date | date: "%Y-%m-%d" }}</td><td><span class="ov-log-type">学习</span></td><td><a href="{{ post.url | relative_url }}">{{ post.title | escape }}</a></td><td>{{ post.excerpt | strip_html | truncate:65 }}</td></tr>{% endfor %}
    {% if ai_posts.size == 0 %}{% for experiment in board.experiments limit:8 %}<tr data-search="{{ experiment.title }}"><td>--</td><td><span class="ov-log-type">待记录</span></td><td><a href="{{ '/lab/roadmap/' | relative_url }}#{{ experiment.anchor }}">{{ experiment.title }}</a></td><td>{{ experiment.description }}</td></tr>{% endfor %}{% endif %}
    </tbody></table><p id="ov-log-empty" class="ov-empty" hidden>这个时间范围内还没有已发布的学习日志。</p></div></section>
    <section class="ov-panel ov-projects" id="projects"><div class="ov-section-heading"><h2>项目实践</h2><a href="{{ '/lab/roadmap/' | relative_url }}#projects">查看实践关联 →</a></div><div class="ov-project-list">
      <article class="lab-main-project" data-search="SecAgent 信息安全智能体 独立研究 竞赛 论文">
        <h3>SecAgent <span>信息安全智能体研究项目</span></h3>
        <p>围绕自主决策、上下文、工具调用与系统评估，记录独立研究中的问题、实验依据和阶段成果。</p>
        <a href="{{ '/lab/research/' | relative_url }}#secagent">进入研究记录 →</a>
      </article>
      <article class="ov-project" data-search="CTF Mentor Agent 工具调用 安全领域"><span class="ov-project-state"><i></i>实践方向</span><div class="ov-project-copy"><h3>CTF Mentor</h3><p>围绕 CTF 学习与复盘，连接上下文管理、分层提示和工具调用，让每一步实践留下可解释的过程。</p><div class="ov-tags"><span>Agent</span><span>工具调用</span><span>学习复盘</span><span>安全领域</span></div></div><div class="ov-project-action"><span>关联学习主题</span><strong>Context / Tools</strong><a href="{{ '/lab/roadmap/' | relative_url }}#projects">查看关联 ↗</a></div></article>
      <article class="ov-project" data-search="Aemeth Agent 角色 记忆 语音"><span class="ov-project-state"><i></i>实践方向</span><div class="ov-project-copy"><h3>Aemeth Agent</h3><p>围绕角色一致性、长期记忆与语音交互，思考信息的保留、检索和更新方式，在已有项目中验证设计。</p><div class="ov-tags"><span>长期记忆</span><span>角色一致性</span><span>语音交互</span><span>API 集成</span></div></div><div class="ov-project-action"><span>关联学习主题</span><strong>Memory / Tools</strong><a href="{{ '/lab/roadmap/' | relative_url }}#knowledge">查看关联 ↗</a></div></article>
    </div></section>
  </div>
  <details class="ov-resources" id="resources"><summary>资源收藏 · 教材与课程 ↗</summary><div>{% for stage in site.data.ai_learning.stages %}{% include ai-source-link.html stage=stage %}{% endfor %}</div></details>
</div>
