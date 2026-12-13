---
layout: ai-lab
title: 学习路线
ai_section: roadmap
permalink: /lab/roadmap/
sitemap: false
---
{% include ai-learning-summary.html %}
<div class="ai-lab reference-board" data-ui-version="route-reference-v4" data-progress-version="linked-v1">
  <section class="ref-panel ref-module" aria-labelledby="module-title">
    <a class="ref-back" href="{{ '/lab/' | relative_url }}"><span>←</span> 返回学习总览</a>
    <div class="ref-module-heading"><span class="ref-badge">当前学习模块</span><h1 id="module-title">深入理解 AI Agent</h1><p>{{ board.subtitle }}</p></div>

    <div class="ref-feature-grid">
      <article class="ref-feature"><h2><svg><use href="#i-book"/></svg>当前章节</h2>
        {% if current_module %}<h3>第 {{ current_module.chapter }} 章 · {{ current_module.title }}</h3><p>{{ current_module.description }}</p>{% else %}<h3>十章个人练习已完成</h3><p>回看各章的验收结果。</p>{% endif %}
        <a class="lab-book" href="{{ agent_stage.reading_url | relative_url }}" target="_blank" rel="noopener">读教材 PDF ↗</a>
      </article>
      <article class="ref-feature"><h2><svg><use href="#i-target"/></svg>学习目标</h2>
        {% if current_module %}<ul>{% for goal in current_module.goals %}<li>{{ goal }}</li>{% endfor %}</ul><p>本章成果 · {{ current_module.output }}</p>{% else %}<p>在新环境重跑演示并整理局限。</p>{% endif %}
      </article>
      <article class="ref-feature ref-next"><h2><svg><use href="#i-play"/></svg>下一个实验</h2>
        {% if next_experiment %}<h3>{{ next_experiment.number }} · {{ next_experiment.title }}</h3><p>{{ next_experiment.description }}</p><a class="ref-primary" href="#{{ next_experiment.anchor }}">继续实验 →</a>{% else %}<h3>个人练习已完成</h3><a class="ref-primary" href="#projects">复盘通用原型 →</a>{% endif %}
      </article>
    </div>
    <details class="study-scale" id="mastery">
      <summary>掌握等级 · {{ assessed }} / 10 章已自评　·　{{ mastered }} 章达到 Lv.3 及以上</summary>
      <ol>{% for criterion in site.data.ai_study.criteria %}<li><strong>Lv.{{ forloop.index }}　{{ site.data.ai_study.levels[forloop.index] }}</strong>　{{ criterion }}</li>{% endfor %}</ol>
      <p>在各章底部提交自评。练习完成度和掌握等级独立记录，未自评的章节不计入等级统计。</p>
    </details>
    <div class="ref-experiment-heading"><h2><svg><use href="#i-check"/></svg>个人练习</h2><div class="ref-progress"><span>{{ experiments_completed }} / {{ experiments_total }} 完成</span><span class="ref-progress-track"><i style="width:{{ experiments_percent }}%"></i></span><span>{{ experiments_percent }}%</span></div></div>
    <div id="experiments">
    {% for course_unit in agent_stage.modules %}
      {% capture unit_key %}agent-unit-{{ forloop.index }}{% endcapture %}
      {% include ai-unit-state.html unit_id=unit_key %}
      {% include ai-review-state.html number=course_unit.chapter %}
      {% assign supplement = site.data.ai_study.python | where: 'id', chapter_plan.py | first %}
      <details class="lab-chapter" id="chapter-{{ course_unit.chapter }}"{% if current_module.chapter == course_unit.chapter %} open{% endif %}>
        <summary><span>第 {{ course_unit.chapter }} 章</span><strong>{{ course_unit.title }}</strong><small class="study-rating">{% if mastery > 0 %}Lv.{{ mastery }}{% else %}未自评{% endif %}</small><small>{{ unit_done }} / {{ unit_tasks.size }}</small></summary>
        <div class="lab-read" data-search="{{ course_unit.title }} {{ chapter_plan.focus }} {{ supplement.title }}">
          <h4>01　理论学习</h4><p>{{ chapter_plan.focus }}</p>
          <a href="{{ agent_stage.web_url }}book/chapter{{ course_unit.chapter }}/" target="_blank" rel="noopener">本章正文 ↗</a>
          <a href="{{ agent_stage.reading_url | relative_url }}" target="_blank" rel="noopener">教材 PDF ↗</a>
          <a href="{{ '/lab/python/' | relative_url }}#{{ supplement.id }}">补基础 · {{ supplement.title }} →</a>
        </div>
        <h4>02　官方实验 <small>选做 {{ official_count }} / {{ chapter_plan.labs.size }}</small></h4>
        <div class="study-official">
          {% for lab in chapter_plan.labs %}
          <a class="study-example" data-search="{{ course_unit.title }} {{ lab.id }} {{ lab.title }} {{ lab.hint }} 官方实验" href="{{ agent_stage.source_url }}/blob/{{ agent_stage.pdf_release }}/{{ lab.path }}" target="_blank" rel="noopener">
            <strong>{{ lab.id }}　{{ lab.title }} ↗</strong><span>{{ lab.hint }}</span>
            {% if review.official_done contains lab.id %}<small>已复现</small>{% endif %}
          </a>
          {% endfor %}
        </div>
        <a class="study-all" href="{{ agent_stage.source_url }}/blob/{{ agent_stage.pdf_release }}/chapter{{ course_unit.chapter }}/README.md" target="_blank" rel="noopener">查看本章全部官方实验 ↗</a>
        <h4>03　个人实践 <small>{{ course_unit.output }}</small></h4>
        <div class="ref-experiments">
        {% for experiment in unit_tasks %}
          {% include ai-experiment-state.html experiment=experiment %}
          <details class="ref-experiment {{ exp_state }}" id="{{ experiment.anchor }}" data-experiment-id="{{ experiment.id }}" data-state="{{ exp_state }}" data-search="{{ course_unit.title }} {{ experiment.title }} {{ experiment.description }} {{ experiment.read }} {{ experiment.steps }}">
          <summary><span class="ref-checkbox{% if exp_state == 'completed' %} is-completed{% endif %}" aria-label="{{ exp_label }}">{% if exp_state == 'completed' %}✓{% endif %}</span><span class="ref-experiment-number">{{ experiment.number }}</span><strong>{{ experiment.title }}</strong><span class="ref-experiment-desc">{{ experiment.description }}</span><span class="ref-state">{{ exp_label }}</span><time>{% if exp_state == 'completed' %}{{ exp_completed_at | default: '--' }}{% else %}--{% endif %}</time></summary>
          <div class="ref-experiment-body">
            <strong>先读</strong><p>第 {{ experiment.chapter }} 章 · {{ experiment.read }}</p>
            <strong>动手任务</strong><p>{{ experiment.steps }}</p>
            <strong>验收标准</strong><p>{{ experiment.check }}</p>
            <div class="ai-experiment-actions">
              <a href="{{ agent_stage.reading_url | relative_url }}" target="_blank" rel="noopener">阅读教材 PDF ↗</a>
              {% if experiment.chapter == 1 and forloop.index <= 3 %}<a href="{{ agent_stage.source_url }}/blob/{{ agent_stage.pdf_release }}/chapter1/web-search-agent/README.md" target="_blank" rel="noopener">官方离线示例 ↗</a>{% endif %}
              {% if exp_note_url != '' %}<a class="ai-experiment-note" href="{{ exp_note_url | relative_url }}">查看学习笔记 →</a>{% endif %}
              {% include ai-note-link.html experiment=experiment %}
              <a href="https://github.com/why-ww/why-ww.github.io/edit/main/_data/ai_learning.yml" target="_blank" rel="noopener">更新完成状态 ↗</a>
            </div>
            <small>编号 {{ experiment.id }} · 实际验收通过后，将笔记中的 learning_status 改为 completed 并提交，发布后自动更新进度。</small>
          </div></details>
        {% endfor %}
        </div>
        {% include ai-review-panel.html %}
      </details>
    {% endfor %}
    </div>
  </section>
  <section class="ref-panel ref-roadmap" aria-labelledby="roadmap-title">
    <div class="ref-panel-heading"><div class="ref-heading-icon"><svg><use href="#i-map"/></svg><div><h2 id="roadmap-title">学习路线图</h2><p>先做 Agent，开发时查阅两门辅助课程。</p></div></div><a href="#projects">项目里程碑 →</a></div>
    <div class="ref-track-list">
    {% for track in site.data.ai_learning.stages %}
      {% assign units_completed = 0 %}
      {% for unit in track.modules %}
        {% capture unit_key %}{{ track.id }}-unit-{{ forloop.index }}{% endcapture %}
        {% include ai-unit-state.html unit_id=unit_key %}
        {% if unit_state == 'completed' %}{% assign units_completed = units_completed | plus: 1 %}{% endif %}
      {% endfor %}
      {% assign units_percent = units_completed | times: 100 | divided_by: track.modules.size %}
      <section class="ref-track" id="{{ track.id }}">
        <div class="ref-track-heading"><span class="ref-track-number">{{ forloop.index }}</span><h3>{% if track.id == 'agent' %}Agent 主线{% elsif track.id == 'cs146s' %}CS146S 选学{% else %}Infra 选读{% endif %}</h3><div class="ref-progress"><span>{{ units_completed }} / {{ track.modules.size }} 单元</span><span class="ref-progress-track"><i style="width:{{ units_percent }}%"></i></span><span>{{ units_percent }}%</span></div></div>
        <div class="ref-track-units">
        {% for unit in track.modules %}
          {% capture unit_key %}{{ track.id }}-unit-{{ forloop.index }}{% endcapture %}
          {% include ai-unit-state.html unit_id=unit_key %}
          <a id="{{ unit_key }}" class="ref-track-unit{% if unit_state == 'in_progress' or unit_key == next_experiment.unit_id %} is-current{% endif %}" href="{% if track.id == 'agent' %}#chapter-{{ unit.chapter }}{% elsif track.pdf_url %}{{ track.reading_url | relative_url }}{% else %}{{ track.reading_url }}{% endif %}" data-search="{{ unit.title }} {{ unit.output }}{% if unit.chapter == 3 %} Memory{% endif %}">
            <span class="ref-node"></span><span class="ref-unit-index">{% if unit.chapter %}第 {{ unit.chapter }} 章{% else %}选读 {{ forloop.index }}{% endif %}</span><strong>{{ unit.title }}</strong><span class="ref-unit-status"><i></i>{{ unit_label }}</span>
          </a>
        {% endfor %}
        </div>
      </section>
    {% endfor %}
    </div><p class="ref-plan-note">单元状态按个人练习统计。官方实验和自评单独记录。</p>
  </section>
  <section class="ref-panel ref-journal" id="learning-log"><div class="ref-panel-heading"><div class="ref-heading-icon"><svg><use href="#i-file"/></svg><div><h2>学习日志</h2><p>记录学习过程，沉淀思考与收获</p></div></div><a href="https://github.com/why-ww/why-ww.github.io/tree/main/_posts" target="_blank" rel="noopener noreferrer">查看全部日志 →</a></div><div class="ref-table-wrap"><table class="ref-log-table"><thead><tr><th>日期</th><th>类型</th><th>标题</th><th>简要总结</th></tr></thead><tbody>{% for post in ai_posts limit:5 %}<tr data-search="{{ post.title | escape }}"><td>{{ post.date | date: "%Y-%m-%d" }}</td><td><span class="ref-state">学习</span></td><td><a href="{{ post.url | relative_url }}">{{ post.title | escape }}</a></td><td>{{ post.excerpt | strip_html | truncate:65 }}</td></tr>{% endfor %}{% if ai_posts.size == 0 %}{% for experiment in board.experiments limit:5 %}<tr class="ref-log-planned" data-search="{{ experiment.title }}"><td>--</td><td><span class="ref-state">待记录</span></td><td><a href="#{{ experiment.anchor }}">{{ experiment.title }}</a></td><td>{{ experiment.description }}</td></tr>{% endfor %}{% endif %}</tbody></table></div></section>

  <section class="ref-panel ref-knowledge" id="projects">
    <div class="ref-panel-heading"><div class="ref-heading-icon"><svg><use href="#i-graph"/></svg><div><h2>通用原型 · 实践里程碑</h2><p>用模拟数据练工程能力。版本状态取自个人练习，独立研究另行记录。</p></div></div></div>
    <div id="knowledge" class="lab-releases">
    {% for unit in agent_stage.modules %}
      {% if unit.output contains 'v0.' or unit.output contains 'v1.' %}
        {% assign milestone = board.experiments | where: 'chapter', unit.chapter | last %}
        {% include ai-experiment-state.html experiment=milestone %}
        <a href="#{{ milestone.anchor }}"><strong class="ref-chart-titles">{{ unit.output }}</strong><span>第 {{ unit.chapter }} 章 · {{ exp_label }}</span></a>
      {% endif %}
    {% endfor %}
    </div>
    <p class="ref-plan-note"><a href="{{ '/lab/research/' | relative_url }}#secagent">SecAgent · 查看信息安全智能体研究记录 →</a></p>
  </section>
</div>
<details class="ref-resource-panel" id="resources"><summary>资源导航 · 教材与课程 ↗</summary><div>{% for stage in site.data.ai_learning.stages %}{% include ai-source-link.html stage=stage %}{% endfor %}</div></details>
<p class="ref-about" id="about">个人 AI 工程学习记录 · 理解原理，亲手验证，持续复盘。</p>
