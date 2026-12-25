(() => {
  const formExitNote = ['返回校验', [
    ['触发时机', '点击左上角「返回」时，先校验是否有修改项。'],
    ['无修改项', '当前内容与进入时一致，直接返回上一页。修改后恢复原值也按无修改处理。'],
    ['有修改项', '弹出「放弃修改？」二次确认。', [
      ['「继续编辑」按钮', '关闭弹窗，保留本次修改。'],
      ['「放弃并退出」按钮', '丢弃本次修改并返回上一页。'],
    ]],
  ]];
  const weeklyNote = ['每周执行', '切换到「每周」时默认勾选周一至周五，可多选。取消全部勾选时不立即提示。'];
  const zoneNote = ['时区提示（仅特殊情况）', '手机与机器人时区一致时不提示。以下两种情况仅在开始时间下方提示，不影响保存。', [
    ['时区不一致', '显示「将按机器人时区 {时区} 执行。」'],
    ['无法获取机器人时区', '显示「暂无法获取机器人时区，将按机器人时区执行。」'],
  ]];
  const weeklyFeedback = '取消勾选所有执行日 → 点击「保存定时任务」→ 停止保存，留在当前页并保留已填内容，Toast 提示「请至少选择一天」。';
  const calendarVisibilityNote = ['任务展示范围', '日历只显示已启用且在所选日期有排程的定时任务。关闭后，该任务从日历移除，并停止参与时间冲突判断。可在「定时任务列表 → 未启用」中查看、编辑或重新开启。重新开启后，会按执行日期和时间显示在日历中。'];
  const groups = [
    ['normal', '入口', [
      ['devices', '首页 · 设备列表', [['设备卡片', [
        ['打开设备', '点击设备卡片进入该设备详情，查看设备状态及任务入口。'],
      ]]]],
      ['device-detail', '设备详情', []],
      ['pin-task', '新建拍哪扫哪任务', [['拍摄与清洁', [
        ['拍摄', '拍摄当前地图内的区域 → 点击停止或录满 15 秒 → 进入预览。'],
        ['预览', '默认播放，可暂停、继续、重拍或确认视频。'],
        ['位置匹配', '确认视频 → 同步数据 → 提取环境特征 → 匹配地图位置。匹配完成后显示现场画面、地图目标位置和清洁范围。'],
        ['开始清洁', '机器人空闲时直接开始，任务进度页依次显示「前往目标区域中」→ 到达后的清洁进度。'],
        ['加入队列', '机器人忙碌时将任务加入队尾，自动滚动到新任务并高亮。机器人空闲后按顺序执行。'],
      ]]]],
    ]],
    ['normal', '任务管理', [
      ['clean-guide', '清洁任务功能引导', [['显示时机', '仅在用户首次进入清洁任务列表时显示引导。'], ['新建入口', '点击右上角「＋」创建清洁任务。'], ['更多操作', '点击「下一步」后可点击高亮的「…」查看操作菜单。点击「知道了」或关闭图标可结束引导。']]],
      ['clean-list', '清洁任务列表', [
        ['分类与搜索', [
          ['切换分类', '点击「本机任务」或「收藏任务」切换列表。分类为空时显示「暂无任务」。'],
          ['收藏任务', '保留历史收藏的云端任务。取消收藏后，该云端任务无法再次收藏。新增收藏仅支持本机任务。本机任务列表仅更新星标。收藏列表取消本机收藏时提示「已取消收藏」，取消云端收藏时提示「已取消收藏，云端任务无法再次收藏」。删除云端或本机源任务时，收藏列表和数量同步更新。'],
          ['搜索任务', '在分类下方输入任务名称，筛选当前列表。切换分类后保留搜索词，并更新结果。'],
          ['排列顺序', '按创建时间从新到旧排列。'],
        ]],
        ['顶部操作', [
          ['云端任务', '点击右上角的云朵图标，进入云端任务列表。'],
          ['新建任务', '点击右上角的「＋」，进入新建清洁任务页。'],
        ]],
        ['任务卡片', [
          ['任务名称', '名称过长时用「…」省略中间部分，保留开头和结尾。副本名称保留完整后缀和编号，如「大厅日常…地_副本 2」。'],
          ['编辑任务', '点击卡片，或点击卡片的「…」后在操作菜单选择「编辑任务」，进入编辑页并回显已保存的参数。'],
          ['复制任务', '点击卡片的「…」，在操作菜单选择「复制任务」。', [
            ['复制中', '显示「正在复制任务…」，等待结果期间不可重复提交。'],
            ['复制成功', '关闭加载提示，按原配置新增一条本机任务。名称依次使用「_副本」「_副本 2」「_副本 3」等后缀，优先使用未占用的最小编号。'],
            ['复制失败或超时', '收到失败结果或等待超时 → 关闭加载提示 → Toast 提示「复制失败，请重试」。列表保持不变，可重新复制。'],
          ]],
          ['删除任务', '点击卡片的「…」，在操作菜单选择「删除任务」，弹出确认框。', [
            ['点击「删除」', '删除成功后，移除任务卡片并更新任务数量，Toast 提示「任务已删除」。已收藏的任务同步从「收藏任务」中移除。当前分类为空时显示「暂无任务」。'],
            ['点击「取消」', '关闭弹窗，任务列表保持不变。'],
          ]],
        ]],
        ['操作校验', [
          ['机器人离线', '新建、编辑、复制、删除按钮置灰且不可操作，点击卡片也无法进入编辑页。恢复在线后，按任务状态恢复可用操作。'],
          ['任务执行中', '清洁任务或关联的定时任务正在执行时，「编辑任务」和「删除任务」置灰。执行结束后恢复可用。', [
            ['编辑', '点击任务卡片或「编辑任务」→ Toast 提示「任务正在执行，暂不支持编辑」。'],
            ['删除', '点击「删除任务」→ Toast 提示「任务正在执行，暂不支持删除」，不弹出删除确认框。'],
          ]],
          ['多地图任务', '机器人端支持创建和编辑多地图任务。手机端的「编辑任务」和「复制任务」入口置灰。', [
            ['编辑', '点击任务卡片或「编辑任务」→ Toast 提示「暂不支持编辑多地图任务」。'],
            ['复制', '点击「复制任务」→ Toast 提示「暂不支持复制多地图任务」。'],
          ]],
        ]],
      ]],
      ['clean-create', '新建清洁任务', [
        ['任务名称', [
          ['默认名称', '预填「任务 N」。'],
          ['输入限制', '最多 30 个字符，实时显示字数。'],
          ['达到上限', '右侧显示「30/30」。继续输入时，超出部分无法录入。删除部分字符后可继续输入。'],
        ]],
        ['清洁区域', [
          ['未选择', '显示「未选择区域」。'],
          ['已选择', '确认选区后，显示所选地图的缩略图和「已选：地图名称 · N 个区域」。'],
          ['选择入口', '点击进入地图选择。'],
        ]],
        ['清洁模式', [
          ['默认项', '与机器端一致。'],
          ['切换模式', '展示对应的方案和参数。'],
          ['调整档位', '点击参数选择档位。支持关闭的参数可选择「关闭」。'],
        ]],
        ['其他设置', [
          ['障碍物高度判定值', '默认 7.5 cm。点击当前值可选择 3.0–10.0 cm，每 0.5 cm 一档。选中后更新数值并关闭弹窗，点击「取消」保留原值。'],
          ['问号说明', '点击问号展开说明气泡。再次点击该问号、点击其他选项或空白处，均会收起气泡。点击其他问号时，收起当前气泡并展开对应说明。'],
        ]],
        ['保存校验', [
          ['校验顺序', '点击「保存任务」后，依次校验机器人在线状态 → 任务名称 → 地图与清洁区域。首项未通过即停止并提示。'],
          ['机器人在线状态', '点击保存时检查机器人是否在线，写入前再次检查。离线时提示「机器人已离线，请检查机器人网络后重试。」留在表单并保留已填内容。'],
          ['名称为空', '提示「请输入任务名称」并聚焦输入框。'],
          ['未选区域', '提示「请先选择地图与清洁区域」并聚焦选择框。'],
          ['保存成功', '返回清洁任务列表。'],
        ]],
        formExitNote,
      ]],
      ['clean-area', '新建清洁任务-选地图', [
        ['地图展示与筛选', [
          ['展示范围', '仅展示已上传至云端的地图。默认显示全部楼层，搜索词为空。'],
          ['搜索与筛选', '输入地图名称或切换楼层，列表按搜索词和楼层实时筛选。点击「×」清空搜索词。'],
        ], 'sMapList'],
        ['地图选择与回显', [
          ['单选地图', '每次只能选择一张地图。新建任务时默认未选，编辑时默认选中任务已保存的地图。'],
          ['再次进入', '保留当前选择。若已选地图未完整显示，自动滚动到该地图并聚焦。若已完整显示，则从列表顶部展示。'],
          ['进入选区', '选中地图 → 点击「下一步」→ 进入「选择清洁区域」。'],
        ], 'sMapList'],
        ['选择校验', [
          ['未选地图', '点击「下一步」提示「请先选择地图」，留在当前页。'],
        ], 'sMapList'],
        ['空状态与提示', [
          ['暂无地图', '云端没有已上传的地图时，显示「暂无地图」，提示「请先在机器人端上传地图」。「下一步」不可用。'],
          ['无匹配结果', '显示「未找到匹配的地图」。修改或清空搜索词，或切换楼层后，列表重新筛选。'],
        ], 'sMapList'],
      ]],
      ['clean-area-pick', '新建清洁任务-选地图-选区域', [
        ['全局选择规则', [
          ['默认选择与回显', '', [
            ['默认选区', '首次进入或切换地图时，默认全选当前地图的清洁区域。'],
            ['已选回显', '再次进入同一张已配置的地图时，回显已勾选的区域。'],
          ]],
          ['选区同步', '地图与列表同步显示勾选状态，底部显示已选区域数量和面积。点击「下一步」进入「调整顺序」。'],
          ['步骤切换与返回', '', [
            ['选区流程', '选择区域 → 调整顺序 → 设置点位。'],
            ['切换步骤', '点击「上一步」或「下一步」，保留已选内容、执行顺序和当前面板高度。'],
            ['返回地图列表', '在任一步骤点击左上角返回 → 退出选区并返回地图列表 → 恢复进入选区前的配置。'],
          ]],
        ], 'sAreaPick', 'area'],
        ['交互方式 1：地图选择区域', [
          ['默认视野', '进入选区页时，地图自动适配可视范围，完整显示所有清洁区域边界。'],
          ['调整地图视野', '地图可缩放，放大后可拖动查看局部。下拉选区面板可扩大地图视野。'],
          ['地图点选', '地图上仅可选择清洁区域，点位仅供查看。点击区域选中，再次点击取消选择。'],
          ['区域重叠', '点击多个清洁区域的重叠处 → 收起选区列表 → 打开候选面板。地图标出覆盖点击位置的所有区域，面板逐行列出这些区域的名称。每行对应一个区域，可单独勾选或取消勾选。', [
            ['初始高度', '默认沿用原面板和底栏的总高度。原面板已收起时，按内容定高，完整显示标题、候选项和「确定」，无需滚动或拉伸。'],
            ['展开与收起', '在面板顶部上滑展开、下滑收起，每次切换一档。收起 → 默认高度 → 全部展开。点击手柄可收起或恢复默认高度。调整高度不改变已选区域和执行顺序。'],
            ['切换区域', '勾选或取消时，地图与列表同步更新选中状态。'],
            ['操作地图', '点击面板外的空白处、拖动或缩放地图时，候选面板保持当前高度，已选区域和顺序不变。'],
            ['点击「确定」', '收起候选面板，恢复原选区布局并保留当前选择。'],
            ['右上角 ×', '关闭面板，恢复打开前的选区和清洁顺序。'],
          ]],
        ], 'sAreaPick', 'area'],
        ['交互方式 2：列表选择区域', [
          ['勾选和搜索', '用复选框逐项选中或取消。按区域名称搜索时保留已选结果。'],
          ['批量选择', '「全选」仅作用于筛选结果，按已选数量显示未选、部分选中或全选。'],
          ['地图自动定位', '以底部列表面板未遮挡的地图范围为可视区域。', [
            ['勾选区域', '区域完整可见时保持当前视窗。部分可见或不可见时，先平移地图。若仍无法完整显示，再缩小至该区域完整可见。'],
            ['取消勾选', '保持当前视窗，仅更新选中状态。'],
            ['全选', '点击「全选」后，地图自动调整位置和缩放比例，使所有已选区域完整显示在面板未遮挡的范围内。'],
          ]],
          ['面板伸缩', '面板有三档，拖动顶部手柄切换到相邻一档。', [
            ['地图与列表同屏（默认）', '地图在上，列表在下。上拉或点手柄展开列表，下拉进入地图全览。'],
            ['列表展开', '列表占据主要空间。下拉或点手柄回到同屏。'],
            ['地图全览', '收起列表，底部保留已选摘要和当前步骤的操作按钮。上拉手柄或点「展开」回到同屏。'],
          ]],
        ], 'sAreaPick', 'area'],
        ['选区校验', [
          ['未选择区域', '至少选择一个区域才能进入下一步。未选时点击「下一步」，留在当前步骤并提示。'],
        ], 'sAreaPick', 'area'],
        ['排序方式', [
          ['默认状态', '新建任务默认选择「智能排序」，编辑时回显已保存的排序方式。'],
          ['智能排序', '地图和列表均不显示执行序号。任务运行时调用算法接口，动态决定下一个清洁区域。提示下方按原列表顺序展示上一步已勾选的区域名称和面积。列表仅供查看，不代表执行顺序，不支持拖动。'],
          ['手动排序', '首次切换到手动排序时，按上一步勾选区域的先后顺序排列。默认全选时沿用区域列表顺序。拖动卡片调整顺序 → 松手后列表和地图同步更新编号。'],
        ], 'sAreaPick', 'order'],
        ['切换与返回', [
          ['保留顺序', '手动调整顺序后，切换到「智能排序」再切回「手动排序」，恢复上次调整的顺序。'],
          ['增减区域', '点击「上一步」返回选区。取消勾选后，后续区域依次前移。新增或重新勾选的区域排在手动排序列表末尾。'],
          ['设置点位', '点击「下一步」进入「设置点位」，保留排序方式、已调整的顺序和面板高度。'],
        ], 'sAreaPick', 'order'],
        ['设置点位', [
          ['选择方式', '在地图或列表中点选点位，两处同步显示。本步不能更改清洁区域。'],
          ['再次进入', '保留上次选择的点位。'],
          ['返航点', '默认选中第一个可用的返航点。可改选，不可取消。'],
          ['自倾倒工作站和维护点（非必选）', '每类最多选一个，再点一次即可取消。地图上有自倾倒工作站时才显示该选项。'],
        ], 'sAreaPick', 'points'],
        ['确认选区与校验', [
          ['确认流程', '点击「确认」→ 检查机器人是否在线 → 检查是否已选返航点 → 返回任务表单并更新配置。'],
          ['机器人离线', '留在当前页，保留已选区域、执行顺序和点位设置。Toast 提示「机器人已离线，请检查机器人网络后重试。」'],
        ], 'sAreaPick', 'points'],
      ]],
      ['clean-edit', '编辑清洁任务', [
        ['初始状态', [
          ['表单回显', '载入原任务的名称、地图、清洁区域及顺序、点位和清洁参数。'],
          ['区域摘要', '显示已选地图名称和区域数量。'],
        ]],
        ['保存校验', [
          ['校验顺序', '点击「保存任务」后，依次校验机器人在线状态 → 任务名称 → 地图与清洁区域。首项未通过即停止并提示，字段有误时定位到对应控件。'],
          ['机器人在线状态', '点击保存时检查机器人是否在线，写入前再次检查。离线时提示「机器人已离线，请检查机器人网络后重试。」留在表单并保留已填内容。'],
          ['保存成功', '更新原任务并返回列表。'],
        ]],
        formExitNote,
      ]],
    ]],
    ['normal', '定时任务', [
      ['schedule-guide', '定时任务功能引导', [['显示时机', '仅在用户首次进入定时任务列表时显示引导。'], ['新建入口', '点击右上角「＋」创建定时任务。'], ['更多操作', '点击「下一步」后可点击高亮的「…」查看操作菜单。点击「知道了」或关闭图标可结束引导。']]],
      ['schedule-list', '定时任务列表', [
        ['列表展示与搜索', [
          ['展示顺序', '按执行时间从早到晚排列。'],
          ['搜索任务', '按任务名称筛选当前列表。无匹配结果时显示「未找到匹配的任务」。'],
        ]],
        ['顶部操作', [
          ['日历入口（本期不做）', '点击日历图标进入日历视图。'],
          ['新建任务', '点击「＋」进入新建定时任务页。本机暂无清洁任务时，「＋」置灰，点击弹窗引导创建清洁任务。'],
        ]],
        ['任务卡片', [
          ['编辑任务', '点击任务卡片，或点击卡片的「…」后在操作菜单选择「编辑任务」。启停开关独立响应。'],
          ['删除任务', '点击卡片的「…」，在操作菜单选择「删除任务」→ 弹出确认框。点击「删除」后移除任务，Toast 提示「定时任务已删除」。点击「取消」保留任务。'],
        ]],
        ['操作校验', [
          ['机器人离线', '新建、编辑、删除按钮置灰且不可操作。点击任务卡片时留在列表页，Toast 提示「机器人已离线，请检查机器人网络后重试。」恢复在线后，按任务状态恢复可用操作。'],
          ['编辑执行中的任务', '编辑入口置灰。点击卡片或编辑入口时，Toast 提示「任务正在执行，暂不支持编辑」。'],
          ['删除执行中的任务', '删除入口置灰，点击提示「任务正在执行，暂不支持删除」。'],
        ]],
      ]],
      ['schedule-calendar', '定时任务日历视图（本期不做）', [
        ['日历视图（本期不做）', [
            ['日期标记', '周视图和月视图包含当月日期、非当前月日期、今天、选中日期，以及有已启用任务的日期。状态可叠加。', [
              ['当月日期', '显示常规日期数字。'],
              ['非当前月日期', '日期数字置灰。'],
              ['今天', '日期加细框。未选中时用蓝框，选中时用白框。'],
              ['选中日期', '以蓝底高亮。'],
              ['有已启用任务的日期', '日期下方显示圆点，选中时圆点为白色。'],
            ], '具体视觉展示以 UI 为准。'],
            ['展开与收起', '日历默认收起，仅显示选中日期所在的一周。点「展开」查看整月，点「收起」回到周视图。'],
            ['切换日期', '可直接点日期，或点「前一天」「后一天」逐日切换。两侧箭头切换月份。'],
        ]],
        ['当日任务与排程', [
          calendarVisibilityNote,
            ['开始时间分组', '开始时间相同的任务归为一组。各组按开始时间从早到晚排列，同组任务沿用定时任务列表中的显示顺序。'],
            ['任务时段', '卡片上方显示开始和预计结束时间。关联多个清洁任务时累加预计时长，重复执行按次数计入。'],
            ['一条定时任务包含多个清洁任务', '合在同一条目，名称按已配置的执行顺序列出。包含扫地和洗地时，并排显示两种图标。'],
        ]],
        ['日历操作', [
          ['返回列表', '点击右上角的列表图标，返回定时任务列表。'],
          ['新建任务', '点击「＋」进入新建定时任务页。本机暂无清洁任务时，「＋」置灰，点击弹窗引导创建清洁任务。'],
          ['编辑任务', '点击任务条目进入对应的编辑页。任务执行中无法编辑，点击提示「任务正在执行，暂不支持编辑」。'],
          ['机器人离线', '新建和编辑入口置灰且不可操作。'],
        ]],
      ]],
      ['schedule-calendar-option-2', '日历展示方案 2（本期不做）', [['日历展示方案 2（本期不做）', [
        calendarVisibilityNote,
        ['时间轴', '左侧按整点显示刻度。无任务的整小时默认折叠，点虚线可展开。'],
        ['任务时段', '任务块从开始时间对应的位置起画，高度按预计时长等比例显示。卡片内显示起止时间，重叠任务并排。'],
        ['编辑任务', '点击任务卡可编辑，执行中的编辑限制仍适用。'],
      ]]]],
      ['schedule-create', '新建定时任务', [
        ['执行任务', [
          ['默认状态', '未选清洁任务，清洁方式默认「覆盖清洁」，可切换为「巡检清洁」。'],
          ['已选回显', '在选择入口下方按执行顺序展示已选任务，重复加入的任务各占一项。拖动整张卡片排序，点击右上角 × 移除该项。', [
            ['清水排放区', '可自由拖动排序，按所设顺序保存。多选且含清水排放区时，列表下方提示「为保证清洁效率，机器人将最后执行含清水排放区的任务。」'],
          ]],
        ]],
        ['执行时间', [
          ['默认时间', '默认每天执行，开始时间显示「请选择」。'],
          weeklyNote,
          zoneNote,
        ]],
        ['执行策略', [
          ['限定清洁时长', '默认关闭。开启后立即弹出时长选择器，最短可设为 10 分钟。', [
            ['确认时长', '点击「确定」→ 更新清洁时长，并提示到时停止清洁并返航。点击「清洁时长」可重新设置。'],
            ['取消设置', '关闭选择器时保留原值。尚未设置时显示「请选择」。'],
          ]],
          ['允许延迟执行', '默认关闭。开启后，最长等待时长默认为 30 分钟。', [
            ['调整等待时长', '可选 30 分钟至 3 小时，每 30 分钟一档。选择后更新最长等待时长，并提示超时后的处理方式。'],
          ]],
          ['查看说明', '点击对应设置的问号，查看开启和关闭后的执行规则。'],
        ]],
        ['保存校验', [
          ['校验规则', '按顺序校验必填项，遇到首个未通过的项目即停止保存并提示。'],
          ['1. 机器人在线状态', '点击保存时检查机器人是否在线。离线时提示「机器人已离线，请检查机器人网络后重试。」留在表单并保留已填内容。'],
          ['2. 清洁任务', '未选任务时提示「请先选择清洁任务」，滚动到入口并闪烁一次描边。'],
          ['3. 清洁方式', '选择「巡检清洁」且任一任务使用室内停车场地图时，停止保存，保留已填内容，提示「室内停车场地图暂不支持巡检清洁」。'],
          ['4. 执行时间', '校验未通过时停止保存，留在当前页并保留已填内容。', [
            ['每天', '未选择开始时间 → 打开时间选择器，Toast 提示「请选择开始时间」。'],
            ['每周', '先校验执行日 → 再校验开始时间。未勾选任何执行日时，Toast 提示「请至少选择一天」。已勾选执行日但未选择开始时间时，打开时间选择器，Toast 提示「请选择开始时间」。'],
          ]],
          ['5. 限定清洁时长', '仅在开启「限定清洁时长」后校验。未选择时长时打开时长选择器，并提示「请选择清洁时长」。少于 10 分钟时提示「最小持续时间为 10 分钟」。'],
          ['6. 时间冲突', '前面的校验通过后检查排程。发现冲突时弹出「时间冲突」，需二次确认。点击「确认」→ 再次检查机器人是否在线 → 校验通过后保存。点击「取消」留在表单并保留已填内容。'],
          ['保存成功', '保存为已启用的定时任务并返回列表。'],
        ]],
        formExitNote,
      ]],
      ['schedule-edit', '编辑定时任务', [
        ['编辑与保存', [
          ['已选回显', '可自由拖动排序，按所设顺序保存。多选且含清水排放区时，列表下方提示「为保证清洁效率，机器人将最后执行含清水排放区的任务。」'],
          ['初始状态', '回显原任务的开始时间、重复规则、清洁任务及执行顺序、清洁方式和执行策略。'],
          weeklyNote,
          zoneNote,
          ['每周未选择执行日', weeklyFeedback],
          ['保存校验', '与新建一致，室内停车场地图暂不支持巡检清洁。按顺序校验必填项，遇到首个未通过的项目即停止保存并提示。仅在开启「限定清洁时长」后校验时长。时间冲突校验仅适用于已启用任务，发现冲突需二次确认。'],
          ['机器人离线', '留在编辑页，保留已填内容，提示「机器人已离线，请检查机器人网络后重试。」'],
          ['保存成功', '更新原任务并保留原启用状态，返回列表。'],
        ]],
        formExitNote,
      ]],
      ['schedule-bind', '选择清洁任务', [
        ['列表展示与搜索', [
          ['初始状态', '搜索框为空，回显表单中已确认的任务及执行序号。'],
          ['搜索结果', '按任务名称筛选，已选顺序保留。无匹配时显示「没有匹配的清洁任务」。'],
        ]],
        ['选择规则', [
          ['选中任务', '单击未选中的任务卡片 → 将任务加入执行顺序末尾，默认清洁 1 次。卡片右上角显示「1 次」标签。'],
          ['多次清洁', '每点击一次「＋」，就在执行顺序末尾追加一次该任务，次数标签同步更新。例如，点击两次「＋」后，标签由「1 次」变为「3 次」。'],
          ['减少次数', '点击「－」移除该任务的最后一次执行，次数标签同步更新。减至 0 次时取消选中，隐藏标签。'],
          ['取消选中', '再次单击已选中的任务卡片，移除该任务的全部执行次数。'],
        ]],
        ['选择校验', [
          ['置灰条件', '与已选任务的地图无法连通、扫地与洗地或地毯尘推混选、CC1 选择先扫后洗任务。'],
          ['提示', '待需求盘点后确定。'],
          ['选择上限', '最多选择 5 个执行项，同一任务每次清洁均计入上限。'],
          ['达到上限', '已有 5 个执行项时，「＋」置灰。点击置灰的「＋」或因满额而置灰的任务，提示「最多选择 5 个清洁任务」。移除一项后可继续添加。'],
        ]],
        ['确认与返回', [
          ['确认选择', '点击「确认」将选择带回定时任务表单，在「执行任务」区可拖拽排序。'],
          ['返回表单', '点左上角「返回」，本次未确认的选择不带回表单。'],
        ]],
      ]],
    ]],
    ['exception', '清洁任务', [
      ['clean-offline-create', '机器人离线（列表操作受限）', [
        ['触发条件', '进入列表时机器人已离线，或浏览列表时机器人离线。'],
        ['提示', '添加、编辑、复制、删除按钮置灰且不可操作。可点击卡片的「…」打开操作菜单查看，恢复在线后按任务状态恢复可用操作。'],
      ]],
      ['clean-partner-map-missing', '未拉取协作地图', [
        ['触发条件', '下载「先扫后洗」任务时，本机尚未拉取协作机器人对应的地图。'],
        ['操作反馈', '停止下载并提示「请先在机器人端下载地图【地图名称】」。点击「确认」或右上角 × 关闭弹窗，任务保留在云端列表。'],
      ]],
      ['clean-copy-failed', '复制失败或超时', [
        ['触发条件', '复制请求返回失败，或在限定时间内未收到结果。'],
        ['操作反馈', '显示「正在复制任务…」→ 复制失败或超时 → 关闭加载提示，Toast 提示「复制失败，请重试」。原任务保留，不新增副本。'],
        ['重新复制', '点击任务卡片的「…」 → 选择「复制任务」→ 重新发起请求。'],
      ]],
      ['clean-delete-confirm', '删除任务确认', [
        ['触发条件', '点击任务卡片的「…」，在操作菜单选择「删除任务」。'],
        ['弹窗文案', '标题为「删除本机任务？」。正文为「将在本机删除“{任务名称}”任务，且无法恢复。」其中 {任务名称} 取当前待删除任务的名称。'],
        ['操作结果', [
          ['「删除」按钮', '移除该任务并提示「任务已删除」。'],
          ['「取消」或 ×', '关闭弹窗，保留任务。'],
        ]],
      ]],
      ['clean-edit-running', '执行中无法编辑', [
        ['触发条件', '清洁任务正在执行，或其绑定的定时任务正在执行。执行期间包括前往清洁区域、清洁中、暂停中、收水中、探索中和返航中。'],
        ['操作结果', '编辑入口置灰，点击提示「任务正在执行，暂不支持编辑」，留在当前页面。执行结束后可编辑。'],
      ]],
      ['clean-delete-running', '执行中无法删除', [
        ['触发条件', '清洁任务或关联的定时任务正在执行。'],
        ['操作反馈', '「删除任务」置灰。点击后 Toast 提示「任务正在执行，暂不支持删除」，不弹出确认框，任务保留在列表中。'],
      ]],
      ['clean-map-empty', '暂无地图', [
        ['触发条件', '进入「选择地图」时，云端没有已上传的地图。'],
        ['页面状态', '显示「暂无地图」和「请先在机器人端上传地图」。底部「下一步」置灰，可返回任务表单。'],
      ]],
      ['clean-map-unselected', '未选择地图', [
        ['触发条件', '在「选择地图」页未选中任何地图，点击「下一步」。'],
        ['操作结果', '留在地图选择页，居中提示「请先选择地图」。'],
        ['重新校验', '选中地图 → 点击「下一步」→ 进入「选择清洁区域」。'],
      ]],
      ['clean-missing-area', '未选择地图与清洁区域', [
        ['触发条件', '新建或编辑清洁任务时，尚未选定地图与清洁区域，点击「保存任务」。'],
        ['操作结果', [
          ['提示', '留在当前表单，居中提示「请先选择地图与清洁区域」。'],
          ['页面定位', '聚焦「地图与清洁区域」选择框，保留已填写内容。'],
        ]],
        ['重新校验', '选择地图 → 选择清洁区域 → 设置点位 → 点击「确认」→ 返回表单 → 点击「保存任务」。'],
      ]],
      ['clean-offline-save', '提交时机器人离线（新建+编辑）', [
        ['触发条件', '新建或编辑时，确认选择或保存任务前检测到机器人离线。'],
        ['提示', '留在当前页，保留已填内容，提示「机器人已离线，请检查机器人网络后重试。」'],
      ]],
      ['clean-discard', '放弃修改', [
        formExitNote,
        ['弹窗文案', '标题为「放弃修改？」，正文为「退出后，将不保存本次修改。」。'],
        ['重新校验', '只要修改仍未保存，再次点击返回时会重新检查并弹出确认。'],
      ]],
    ]],
    ['exception', '定时任务', [
      ['schedule-no-clean-task', '暂无清洁任务', [
        ['新建入口', '本机没有清洁任务时，右上角「＋」置灰。点击弹出「暂无清洁任务」，提示「请先创建清洁任务，再新建定时任务。」'],
        ['去创建', '进入新建清洁任务页。保存后进入清洁任务列表，不自动返回定时任务页。'],
        ['取消', '关闭弹窗，留在定时任务列表。'],
      ]],
      ['schedule-offline-create', '机器人离线（列表操作受限）', [
        ['触发条件', '进入列表时机器人已离线，或浏览列表时机器人离线。'],
        ['提示', '添加、编辑、删除按钮置灰且不可操作。可点击卡片的「…」打开操作菜单查看，恢复在线后按任务状态恢复可用操作。'],
      ]],
      ['schedule-offline-save', '提交时机器人离线（新建+编辑）', [
        ['触发条件', '新建或编辑时，确认选择或保存任务前检测到机器人离线。'],
        ['提示', '留在当前页，保留已填内容，提示「机器人已离线，请检查机器人网络后重试。」'],
      ]],
      ['schedule-edit-running', '执行中无法编辑', [
        ['触发条件', '定时任务正在执行。执行期间包括前往清洁区域、清洁中、暂停中、收水中、探索中和返航中。'],
        ['操作结果', '编辑入口置灰，点击提示「任务正在执行，暂不支持编辑」，留在当前页面。执行结束后可编辑。'],
      ]],
      ['schedule-delete-running', '执行中无法删除', [
        ['触发条件', '点击执行中定时任务卡片的「…」，打开操作菜单。'],
        ['操作结果', '删除入口置灰，点击提示「任务正在执行，暂不支持删除」。执行结束后可删除。'],
      ]],
      ['schedule-bind-wash', '扫地与洗地不能混选', [['选择校验', '已选扫地任务，洗地任务置灰，点击无提示。反向选择同样适用。']]],
      ['schedule-bind-dust', '扫地与地毯尘推不能混选', [['选择校验', '已选扫地任务，地毯尘推任务置灰，点击无提示。反向选择同样适用。']]],
      ['schedule-bind-coop', 'CC1 不支持先扫后洗', [['选择校验', 'CC1 上的先扫后洗任务置灰，点击无提示。']]],
      ['schedule-map-disconnected', '地图无法连通', [
        ['选择校验', '任务地图与已选任务地图没有共用的电梯或切换点时，任务置灰，点击无提示。'],
      ]],
      ['schedule-drain-last', '含清水排放区的任务最后执行', [
        ['已选回显', '可自由拖动排序，保存和回显均保留所设顺序。仅在执行时，机器人将含清水排放区的任务放到最后。'],
        ['列表下方提示', '为保证清洁效率，机器人将最后执行含清水排放区的任务。'],
      ]],
      ['schedule-parking-patrol', '室内停车场不支持巡检清洁', [
        ['触发条件', '已选任务包含室内停车场地图，选择「巡检清洁」后点击保存。'],
        ['操作反馈', '留在表单并保留已填内容，提示「室内停车场地图暂不支持巡检清洁」。'],
      ]],
      ['schedule-missing-time', '每天未选择执行时间', [
        ['触发条件', '已选择清洁任务，重复规则为「每天」，未选择开始时间。'],
        ['操作反馈', '点击「保存定时任务」→ 停止保存并保留已填内容 → 打开开始时间选择器，Toast 提示「请选择开始时间」。'],
        ['继续保存', '选择开始时间 → 点击「确认」→ 再次点击「保存定时任务」→ 重新校验。'],
      ]],
      ['schedule-missing-days', '每周未选择执行日', [
        ['触发条件', '已选择清洁任务，重复规则为「每周」。'],
        ['操作反馈', weeklyFeedback],
        ['继续保存', '勾选至少一个执行日 → 再次点击「保存定时任务」→ 重新校验。'],
      ]],
      ['schedule-timezone-mismatch', '机器人时区不一致', [
        ['提示', '机器人时区与手机时区不一致时，在开始时间下方显示「将按机器人时区 {时区} 执行。」'],
      ]],
      ['schedule-timezone-unavailable', '无法获取机器人时区', [
        ['提示', '获取失败时，在开始时间下方显示「暂无法获取机器人时区，将按机器人时区执行。」'],
      ]],
      ['schedule-time-conflict', '时间冲突', [
        ['触发条件', '保存定时任务时，发现与已启用任务的排程时间重叠或首尾相接。'],
        ['操作结果', '弹出「时间冲突」进行二次确认。点「取消」保留表单内容，点「确认」继续保存。'],
      ]],
      ['schedule-min-duration', '清洁持续时长不足', [
        ['触发条件', '开启「限定清洁时长」→ 选择少于 10 分钟的时长 → 点击「确定」。'],
        ['操作结果', [
          ['提示', '居中显示「最小持续时间为 10 分钟」。'],
          ['弹窗状态', '保持打开，表单保留上次确认的时长。'],
        ]],
        ['重新校验', '选择不少于 10 分钟的时长 → 点击「确定」→ 关闭弹窗并更新表单时长。'],
      ]],
      ['schedule-missing-task', '未选择清洁任务', [
        ['触发条件', '定时任务没有已选的清洁任务时，点击「保存定时任务」。'],
        ['操作结果', [
          ['提示', '留在定时任务表单，居中提示「请先选择清洁任务」。'],
          ['页面定位', '滚动到「选择清洁任务」入口，蓝色描边闪一次。'],
        ]],
        ['重新校验', '点击「选择清洁任务」→ 勾选任务 → 确认并返回表单 → 点击「保存定时任务」。'],
      ]],
    ]],
  ];
  const schedulePageOrder = [
    'schedule-guide', 'schedule-list', 'schedule-calendar', 'schedule-calendar-option-2',
    'schedule-create', 'schedule-bind', 'schedule-edit',
  ];
  const exceptionPages = [
    ['清洁任务列表', ['clean-offline-create', 'clean-edit-running', 'clean-copy-failed', 'clean-delete-confirm', 'clean-delete-running']],
    ['云端任务', ['clean-partner-map-missing']],
    ['新建与编辑清洁任务', ['clean-missing-area', 'clean-offline-save', 'clean-discard']],
    ['选择地图', ['clean-map-empty', 'clean-map-unselected']],
    ['定时任务列表', ['schedule-no-clean-task', 'schedule-offline-create', 'schedule-edit-running', 'schedule-delete-running']],
    ['选择清洁任务', ['schedule-bind-wash', 'schedule-bind-dust', 'schedule-bind-coop', 'schedule-map-disconnected']],
    ['新建与编辑定时任务', ['schedule-missing-task', 'schedule-drain-last', 'schedule-parking-patrol', 'schedule-missing-time', 'schedule-missing-days', 'schedule-timezone-mismatch', 'schedule-timezone-unavailable', 'schedule-min-duration', 'schedule-offline-save', 'schedule-time-conflict']],
  ];
  const sourcePageById = new Map(exceptionPages.flatMap(([label, ids], order) =>
    ids.map((id, itemOrder) => [id, { label, order, itemOrder }])
  ));
  const pages = groups.flatMap(([flow, group, items]) => {
    const groupPages = items.map(([id, title, noteTitle, note]) => ({
      id, title, flow, group, sourcePage: sourcePageById.get(id), notes: Array.isArray(noteTitle) ? noteTitle : [[noteTitle, note]],
    }));
    if (flow === 'normal') {
      if (group === '定时任务') {
        groupPages.sort((a, b) => schedulePageOrder.indexOf(a.id) - schedulePageOrder.indexOf(b.id));
      }
      return groupPages;
    }
    return groupPages.sort((a, b) => (a.sourcePage?.order ?? Infinity) - (b.sourcePage?.order ?? Infinity)
      || (a.sourcePage?.itemOrder ?? Infinity) - (b.sourcePage?.itemOrder ?? Infinity));
  });
  const byId = new Map(pages.map(page => [page.id, page]));
  const flowNames = { normal: '正常流程', exception: '异常与中断' };
  const screens = {
    sList: 'devices', sDetail: 'device-detail', sTplList: 'clean-list', sSchList: 'schedule-list',
    sPinVideo: 'pin-task', sMapList: 'clean-area', sAreaPick: 'clean-area-pick', sBindPick: 'schedule-bind',
  };
  const select = selector => document.querySelector(selector);
  const layout = select('.layout');
  const tree = select('#flowNav');
  const search = select('#reviewSearch');
  const previous = select('#reviewPrev');
  const next = select('#reviewNext');
  const tabs = [...document.querySelectorAll('[data-review-flow]')];
  const hiddenNavPages = new Set(['devices', 'pin-task']);
  let active = byId.get('device-detail');
  let flow = active.flow;
  let navigating = false;
  let currentScreen;

  function render() {
    const query = search.value.trim().toLowerCase();
    const inFlow = pages.filter(page => page.flow === flow && !hiddenNavPages.has(page.id));
    const matches = inFlow.filter(page => [page.title, page.group, page.sourcePage?.label, flowNames[flow]].some(text => text?.toLowerCase().includes(query)));
    tabs.forEach(tab => tab.setAttribute('aria-pressed', tab.dataset.reviewFlow === flow));
    tree.classList.toggle('review-tree-exceptions', flow === 'exception');
    tree.innerHTML = `<h3>${flowNames[flow]}<span>${matches.length}</span></h3>`;
    for (const group of new Set(matches.map(page => page.group))) {
      const section = document.createElement('section');
      const groupNumber = flow === 'exception' ? { '清洁任务': '1️⃣ ', '定时任务': '2️⃣ ' }[group] ?? '' : '';
      section.innerHTML = `<h4>${groupNumber}${group}</h4>`;
      let currentSourcePage;
      let pageEntries = section;
      for (const page of matches.filter(page => page.group === group)) {
        if (page.sourcePage && currentSourcePage !== page.sourcePage.label) {
          currentSourcePage = page.sourcePage.label;
          const pageGroup = document.createElement('div');
          pageGroup.className = 'review-page-group';
          const heading = document.createElement('h5');
          heading.textContent = currentSourcePage;
          pageEntries = document.createElement('div');
          pageEntries.className = 'review-page-entries';
          pageGroup.append(heading, pageEntries);
          section.append(pageGroup);
        }
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.page = page.id;
        if (page.flow === 'exception') {
          button.innerHTML = '<span aria-hidden="true">·</span>';
          button.append(page.title);
        }
        else {
          const label = { 'clean-area': '选择地图', 'clean-area-pick': '选择清洁区域' }[page.id] ?? page.title;
          button.innerHTML = `<span>${String(inFlow.indexOf(page) + 1).padStart(2, '0')}</span>${label}`;
        }
        if (page === active) button.setAttribute('aria-current', 'page');
        pageEntries.append(button);
      }
      tree.append(section);
    }
    if (!matches.length) tree.insertAdjacentHTML('beforeend', '<p class="review-empty">未找到匹配页面</p>');

    select('#reviewCrumb').innerHTML = ['远程创建和编辑任务', flowNames[active.flow], active.group, active.sourcePage?.label, active.title]
      .filter(Boolean).map((text, index, items) => index === items.length - 1 ? `<strong aria-current="page">${text}</strong>` : `<span>${text}</span>`)
      .join('<span class="review-separator" aria-hidden="true">›</span>');
    renderNotes();
    const siblings = pages.filter(page => page.flow === active.flow && !hiddenNavPages.has(page.id));
    const current = siblings.indexOf(active);
    previous.disabled = current <= 0;
    next.disabled = current === siblings.length - 1;
    previous.dataset.page = siblings[current - 1]?.id || '';
    next.dataset.page = siblings[current + 1]?.id || '';
  }

  const cloudNotes = [
    ['列表展示与搜索', [
      ['展示范围', '仅展示当前机器人尚未下载的云端任务，按上传日期从新到旧排列。'],
      ['搜索任务', '输入任务名称筛选列表。无匹配结果时显示「未找到匹配的任务」。'],
      ['暂无任务', '没有可下载的任务时显示「暂无可下载的任务」。'],
    ]],
    ['删除云端任务', [
      ['删除入口', '点击任务卡片的「…」，在操作菜单选择「删除任务」，弹窗提示仅删除云端任务，不影响已下载到本机的任务。'],
      ['二次确认', '点击「删除」后移除任务并更新数量。点击「取消」或右上角 × 保留任务。'],
    ]],
    ['下载操作与反馈', [
      ['下载任务', '点击「下载」→ 将任务下载到当前机器人。等待结果期间不可重复点击。'],
      ['先扫后洗', '带「先扫后洗」标签的任务，下载前先检查本机是否已从云端拉取协作机器人对应的地图。', [
        ['已拉取', '继续下载任务。'],
        ['未拉取', '停止下载，弹窗提示「请先在机器人端下载地图【地图名称】」。点击「确认」或右上角 × 关闭弹窗，任务保留在列表中。拉取地图后可重新下载。'],
      ]],
      ['下载成功', 'Toast 提示「已添加至本机任务」。任务从当前列表移除，可在当前机器人的「本机任务」中查看和使用。'],
      ['下载失败', 'Toast 提示「下载失败，请重试」。任务保留在列表中，可再次点击「下载」。'],
    ]],
  ];
  document.addEventListener('pudulink-list-change', () => {
    if (currentScreen === 'sTplList') renderNotes();
  });
  document.addEventListener('pudulink-area-step', () => {
    if (currentScreen !== 'sAreaPick') return;
    renderNotes();
    select('.review-notes').scrollTop = 0;
  });
  function renderNotes() {
    const step = select('#apFrame').dataset.pickTab;
    const cloud = currentScreen === 'sTplList' && select('#sTplList').classList.contains('tpl-cloud');
    select('#reviewNotes').innerHTML = (cloud ? cloudNotes : active.notes)
      .filter(([, , screen, tab]) => (!screen || screen === currentScreen) && (!tab || tab === step))
      .map(([title, text]) => {
        if (Array.isArray(text)) {
          const renderItem = ([label, detail, actions, summary]) => {
            const actionList = actions
              ? `<ul class="review-note-actions">${actions.map(renderItem).join('')}</ul>`
              : '';
            return `<li><strong>${label}：</strong>${detail}${actionList}${summary ? `<div>${summary}</div>` : ''}</li>`;
          };
          return `<article><h3>${title}</h3><ul>${text.map(renderItem).join('')}</ul></article>`;
        }
        const points = text.split(/(?<=。)(?![」”])/u).map(point => point.trim()).filter(Boolean);
        const content = points.length > 1
          ? `<ul>${points.map(point => `<li>${point}</li>`).join('')}</ul>`
          : `<p>${text}</p>`;
        return `<article><h3>${title}</h3>${content}</article>`;
      }).join('');
  }

  function sync(page, replace) {
    active = page;
    flow = page.flow;
    const hash = '#/' + page.id;
    if (location.hash !== hash) history[replace ? 'replaceState' : 'pushState'](null, '', hash);
    render();
  }

  function open(id) {
    const page = byId.get(id);
    if (!page) return;
    navigating = true;
    try {
      document.dispatchEvent(new CustomEvent('pudulink-preview', { detail: id }));
    } finally {
      navigating = false;
    }
    sync(page, false);
  }

  document.addEventListener('pudulink-screen', ({ detail: { screen, mode, editing, scheduleView, scheduleCalendarOptionTwo } }) => {
    currentScreen = screen;
    if (navigating) return;
    const form = mode === 'pin' ? 'pin-task' : `${mode === 'sched' ? 'schedule' : 'clean'}-${editing ? 'edit' : 'create'}`;
    const id = screen === 'sCreate' ? form
      : screen === 'sSchList' && scheduleView === 'cal'
        ? (scheduleCalendarOptionTwo ? 'schedule-calendar-option-2' : 'schedule-calendar')
        : screens[screen];
    if (id) sync(byId.get(id), true);
  });
  tabs.forEach(tab => tab.addEventListener('click', () => {
    flow = tab.dataset.reviewFlow;
    render();
  }));
  search.addEventListener('input', render);
  tree.addEventListener('click', event => open(event.target.closest('[data-page]')?.dataset.page));
  [previous, next].forEach(button => button.addEventListener('click', () => open(button.dataset.page)));

  const navToggle = select('#navToggle');
  const notesToggle = select('#notesToggle');
  navToggle.addEventListener('click', () => {
    const collapsed = layout.classList.toggle('nav-collapsed');
    navToggle.textContent = collapsed ? '›' : '‹';
    navToggle.setAttribute('aria-label', collapsed ? '展开页面导航' : '收起页面导航');
    navToggle.setAttribute('aria-expanded', String(!collapsed));
  });
  notesToggle.addEventListener('click', () => {
    const collapsed = layout.classList.toggle('notes-collapsed');
    notesToggle.textContent = collapsed ? '展开说明' : '收起说明';
    notesToggle.setAttribute('aria-expanded', String(!collapsed));
  });
  function followHash() {
    const id = location.hash.slice(2);
    if (byId.has(id)) open(id);
    else if (!location.hash) open('device-detail');
  }
  window.addEventListener('hashchange', followHash);
  document.addEventListener('DOMContentLoaded', () => {
    render();
    if (!location.hash || location.hash.startsWith('#/')) followHash();
  });
})();
