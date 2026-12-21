---
layout: ai-lab
title: Agent 学习路线
ai_section: roadmap
permalink: /lab/roadmap/
sitemap: false
---
{% include ai-learning-summary.html %}
{% assign reading = site.data.ai_journal.agent %}
<header class="path-header">
  <div><a href="{{ '/lab/' | relative_url }}">← 学习总览</a><h1>深入理解 AI Agent</h1><p>设计原理与工程实践 <b>·</b> 李博杰 <b>·</b> {{ agent_stage.pdf_release }}</p></div>
  <a class="gold-button" href="{{ agent_stage.reading_url | relative_url }}?page={{ reading.pdf_page }}" target="_blank" rel="noopener"><svg class="icon"><use href="#i-book"/></svg>从书内第 {{ reading.page }} 页继续 ↗</a>
</header>
<div class="path-stats">
  <a href="#official-{{ site.data.ai_study.chapters.first.labs.first.id }}">官方实验 <strong>{{ official_done_total }} / {{ official_total }}</strong></a>
  <a href="#{% if next_experiment %}{{ next_experiment.anchor }}{% else %}projects{% endif %}">个人练习 <strong>{{ experiments_completed }} / {{ experiments_total }}</strong></a>
  <a href="#mastery">章节自评 <strong>{{ assessed }} / {{ agent_stage.modules.size }}</strong></a>
  {% if next_experiment %}<a class="next-task" href="#{{ next_experiment.anchor }}">下个练习 <strong>{{ next_experiment.number }} · {{ next_experiment.title }} →</strong></a>{% else %}<a class="next-task" href="#projects">个人练习已完成 <strong>回看里程碑 →</strong></a>{% endif %}
</div>
<div class="path-grid">
  <nav class="panel path-menu" id="agent" aria-label="Agent 章节目录">
    <h2>章节目录 <small>按学习顺序</small></h2>
    {% for unit in agent_stage.modules %}
      {% capture unit_key %}agent-unit-{{ forloop.index }}{% endcapture %}
      {% include ai-unit-state.html unit_id=unit_key %}
      <a id="{{ unit_key }}" href="#chapter-{{ unit.chapter }}"{% if unit.chapter == reading.chapter %} class="current"{% endif %}>
        <span>{{ unit.chapter | prepend: '0' | slice: -2, 2 }}</span>{{ unit.title }}{% if unit.chapter == reading.chapter %}<i>在读</i>{% elsif unit_state == 'completed' %}<i>练完</i>{% endif %}
      </a>
    {% endfor %}
  </nav>
  <div class="chapter-stack" id="experiments">
    {% for course_unit in agent_stage.modules %}
      {% capture unit_key %}agent-unit-{{ forloop.index }}{% endcapture %}
      {% include ai-unit-state.html unit_id=unit_key %}
      {% include ai-review-state.html number=course_unit.chapter %}
      {% assign supplement = site.data.ai_study.python | where: 'id', chapter_plan.py | first %}
      <details class="panel lab-chapter" id="chapter-{{ course_unit.chapter }}"{% if reading.chapter == course_unit.chapter or current_module.chapter == course_unit.chapter %} open{% endif %}>
        <summary class="chapter-head">
          <span>第 {{ course_unit.chapter }} 章</span><strong>{{ course_unit.title }}</strong>
          <small>练习 {{ unit_done }}/{{ unit_tasks.size }} <b>·</b> {% if mastery > 0 %}Lv.{{ mastery }}{% else %}未自评{% endif %}</small>
          <svg class="icon chevron"><use href="#i-next"/></svg>
        </summary>
        <div class="chapter-body">
          <p>{{ course_unit.description }}</p>
          {% if course_unit.chapter == 1 %}
          <section class="question" id="q-001">
            <small>{{ reading.section }} <b>·</b> {{ reading.next }} 独立自检</small>
            <h3>{{ reading.prompt }}</h3>
            <ol>
              <li>模型请求测试 <code>max(-3, -5)</code>。</li>
              <li>Python 程序检查参数并调用工具。</li>
              <li>工具返回“期望 -3，实际 -5，测试失败”。</li>
              <li>程序把结果加入下一次发给模型的上下文。</li>
            </ol>
            <p>如果程序在第 3 步完成后、第 4 步开始前崩溃，测试跑过了吗？模型知道实际返回值了吗？假设只有这一条传递途径，请用步骤编号说明依据。</p>
            <a href="{{ '/lab/llm/' | relative_url }}#attention">回顾 LLM 如何利用前文 →</a>
          </section>
          {% endif %}
          <h3>理论学习</h3>
          <p>{{ chapter_plan.focus }}</p>
          <div class="task-actions">
            <a href="{{ agent_stage.web_url }}book/chapter{{ course_unit.chapter }}/" target="_blank" rel="noopener">本章正文 ↗</a>
            <a href="{{ agent_stage.reading_url | relative_url }}" target="_blank" rel="noopener">教材 PDF ↗</a>
            <a href="{{ '/lab/python/' | relative_url }}#{{ supplement.id }}">Python · {{ supplement.title }} →</a>
          </div>
          <h3>官方实验 <small>已复现 {{ official_count }} / {{ chapter_plan.labs.size }}</small></h3>
          {% for lab in chapter_plan.labs %}{% include ai-task.html kind="official" task=lab %}{% endfor %}
          <a class="study-all" href="{{ agent_stage.source_url }}/blob/{{ agent_stage.pdf_release }}/chapter{{ course_unit.chapter }}/README.md" target="_blank" rel="noopener">本章全部官方实验 ↗</a>
          <h3>个人练习 <small>{{ course_unit.output }}</small></h3>
          {% for exercise in unit_tasks %}{% include ai-task.html kind="personal" task=exercise %}{% endfor %}
          {% include ai-review-panel.html %}
        </div>
      </details>
    {% endfor %}
    <details class="panel study-scale" id="mastery">
      <summary>掌握等级 · 已自评 {{ assessed }} 章，{{ mastered }} 章达到 Lv.3 及以上</summary>
      <ol>{% for criterion in site.data.ai_study.criteria %}<li><strong>Lv.{{ forloop.index }}　{{ site.data.ai_study.levels[forloop.index] }}</strong>　{{ criterion }}</li>{% endfor %}</ol>
      <p>在各章末尾提交自评。完成练习不会自动提高掌握等级。</p>
    </details>
  </div>
</div>
<section class="panel resources" id="projects">
  <div class="panel-head"><h2>实践里程碑</h2><a href="{{ '/lab/research/' | relative_url }}#secagent">SecAgent 研究 →</a></div>
  <div class="resource-links milestones" id="knowledge">
    {% for unit in agent_stage.modules %}
      {% if unit.output contains 'v0.' or unit.output contains 'v1.' %}
        {% assign milestone = board.experiments | where: 'chapter', unit.chapter | last %}
        {% include ai-experiment-state.html experiment=milestone %}
        <div><a href="#{{ milestone.anchor }}">{{ unit.output }}</a><span>第 {{ unit.chapter }} 章 · {{ exp_label }}</span></div>
      {% endif %}
    {% endfor %}
  </div>
</section>
{% for track in site.data.ai_learning.stages offset:1 %}
<section class="panel resources" id="{{ track.id }}">
  <div class="panel-head"><h2>{{ track.title }}</h2>{% include ai-source-link.html stage=track %}</div>
  <div class="resource-links milestones">
    {% for unit in track.modules %}
      {% capture unit_key %}{{ track.id }}-unit-{{ forloop.index }}{% endcapture %}
      {% include ai-unit-state.html unit_id=unit_key %}
      <div id="{{ unit_key }}"><a href="{% if track.pdf_url %}{{ track.reading_url | relative_url }}{% else %}{{ track.reading_url }}{% endif %}">{{ unit.title }}</a><span>{{ unit_label }}</span></div>
    {% endfor %}
  </div>
</section>
{% endfor %}
<div id="learning-log">{% include ai-resources.html %}<a href="{{ '/lab/#learning-log' | relative_url }}">查看学习足迹与笔记 →</a></div>
