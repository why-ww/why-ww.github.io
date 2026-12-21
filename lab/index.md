---
layout: ai-overview
title: 学习总览
ai_section: overview
permalink: /lab/
sitemap: false
---
{% include ai-learning-summary.html %}
{% assign journal = site.data.ai_journal %}
{% assign reading = journal.agent %}
{% assign lesson = journal.llm.topics | where: 'id', journal.llm.current | first %}
{% assign last_date = journal.updated | date: '%Y-%m-%d' %}
{% assign post_date = ai_posts.first.date | date: '%Y-%m-%d' %}
{% if post_date and post_date > last_date %}{% assign last_date = post_date %}{% endif %}
<div class="lab-home">
  <div class="page-title"><h1>学习总览</h1><span><svg class="icon"><use href="#i-time"/></svg>更新于 <time>{{ last_date | date: '%Y.%m.%d' }}</time></span></div>
  <section class="courses" id="knowledge" aria-label="当前学习进度">
    <article class="course course-agent">
      <img class="course-art" alt="" src="{{ '/assets/lab/agent.svg' | relative_url }}">
      <div class="course-copy">
        <span class="kicker">Agent 主线</span>
        <h2><a href="{{ '/lab/roadmap/' | relative_url }}">深入理解 AI Agent</a></h2>
        <p>第 {{ reading.chapter }} 章 <b>·</b> {{ reading.section }} {{ reading.topic }}</p>
        <a class="bookmark" href="{{ agent_stage.reading_url | relative_url }}?page={{ reading.pdf_page }}" title="从标记页继续阅读" target="_blank" rel="noopener"><svg class="icon"><use href="#i-book"/></svg>已读至第 {{ reading.page }} 页 <span>PDF 第 {{ reading.pdf_page }} 页 ↗</span></a>
      </div>
      <div class="course-foot"><span>下一步<b>·</b>{{ reading.next }} 独立自检</span><a href="{{ '/lab/roadmap/' | relative_url }}#{{ reading.target }}">继续学习 <svg class="icon"><use href="#i-arrow"/></svg></a></div>
    </article>
    <article class="course course-llm">
      <img class="course-art" alt="" src="{{ '/assets/lab/llm.svg' | relative_url }}">
      <div class="course-copy">
        <span class="kicker">LLM 基础</span>
        <h2><a href="{{ '/lab/llm/' | relative_url }}">大语言模型原理</a></h2>
        <p>专题 {{ lesson.number }} <b>·</b> {{ lesson.title }}</p>
        <div class="bookmark"><svg class="icon"><use href="#i-note"/></svg>已学到 {{ journal.llm.latest }} <span>{{ lesson.status }}</span></div>
      </div>
      <div class="course-foot"><span>待复习<b>·</b>独立计算注意力权重</span><a href="{{ '/lab/llm/' | relative_url }}#{{ lesson.id }}">回顾笔记 <svg class="icon"><use href="#i-arrow"/></svg></a></div>
    </article>
  </section>
  {% if experiments_active > 0 or experiments_completed > 0 %}
  <div class="practice-progress">
    <span>个人练习已完成 {{ experiments_completed }} / {{ experiments_total }} · {{ experiments_percent }}%</span>
    {% if next_experiment %}<a href="{{ '/lab/roadmap/' | relative_url }}#{{ next_experiment.anchor }}">第 {{ next_experiment.chapter }} 章 · {{ next_experiment.number }} {{ next_experiment.title }} →</a>{% else %}<a href="{{ '/lab/roadmap/' | relative_url }}#mastery">个人练习已完成 · 查看自评 →</a>{% endif %}
  </div>
  {% endif %}
  <div class="home-grid">
    <section class="panel ledger" id="experiments" aria-labelledby="task-title">
      <div class="panel-head">
        <h2 id="task-title"><svg class="icon"><use href="#i-flask"/></svg>实验记录</h2>
        <label class="status-filter" hidden><svg class="icon"><use href="#i-filter"/></svg>
          <select aria-label="按实验状态筛选"><option value="all">全部状态</option><option value="completed">已完成</option><option value="in_progress">进行中</option><option value="not_started">未开始</option></select>
        </label>
      </div>
      <div class="filters" role="group" aria-label="按类型筛选" hidden>
        <button data-type="all" aria-pressed="true">全部</button>
        <button data-type="project" aria-pressed="false">项目实验 <span>{{ journal.projects.size }}</span></button>
        <button data-type="official" aria-pressed="false">官方实验 <span>{{ official_done_total }}/{{ official_total }}</span></button>
        <button data-type="personal" aria-pressed="false">个人练习 <span>{{ experiments_completed }}/{{ experiments_total }}</span></button>
      </div>
      <div class="task-list">
        {% for project in journal.projects %}{% include ai-task.html kind="project" task=project %}{% endfor %}
        {% for course_unit in agent_stage.modules %}
          {% include ai-review-state.html number=course_unit.chapter %}
          {% for lab in chapter_plan.labs %}{% include ai-task.html kind="official" task=lab %}{% endfor %}
          {% assign exercises = board.experiments | where: 'chapter', course_unit.chapter %}
          {% for exercise in exercises %}{% include ai-task.html kind="personal" task=exercise %}{% endfor %}
        {% endfor %}
      </div>
      <p class="empty" role="status" hidden>没有符合当前筛选条件的记录。<button type="button">清除筛选</button></p>
      <button class="show-all" hidden></button>
    </section>
    {% include ai-journal.html %}
  </div>
  <section class="panel resources" id="projects">
    <div class="panel-head"><h2><svg class="icon"><use href="#i-box"/></svg>项目实践</h2><a href="{{ '/lab/roadmap/' | relative_url }}#projects">查看里程碑 →</a></div>
    <div class="resource-links projects">
      <div><a href="{{ '/lab/research/' | relative_url }}#secagent">SecAgent →</a><span>信息安全智能体与系统评估</span></div>
      <div><a href="{{ '/lab/roadmap/' | relative_url }}#chapter-4">CTF Mentor →</a><span>学习复盘中的上下文与工具调用</span></div>
      <div><a href="{{ '/lab/roadmap/' | relative_url }}#chapter-3">Aemeath →</a><span>长期记忆、偏好检索与语音交互</span></div>
    </div>
  </section>
  {% include ai-resources.html %}
</div>
