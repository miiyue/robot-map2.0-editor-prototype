(() => {
  const formExitNote = ['返回校验', [
    ['触发时机', '点击左上角「返回」时，先校验是否有修改项。'],
    ['无修改项', '当前内容与进入时一致，直接返回上一页。修改后恢复原值也按无修改处理。'],
    ['有修改项', '弹出「放弃修改？」二次确认。', [
      ['「继续编辑」按钮', '关闭弹窗，保留本次修改。'],
      ['「放弃并退出」按钮', '丢弃本次修改并返回上一页。'],
    ]],
  ]];
  const calendarVisibilityNote = ['任务展示范围', '日历只显示已启用且在所选日期有排程的定时任务。关闭后，该任务从日历移除，并停止参与时间冲突判断。可在「定时任务列表 → 未启用」中查看、编辑或重新开启。重新开启后，会按执行日期和时间显示在日历中。'];
  const groups = [
    ['normal', '入口', [
      ['devices', '首页 · 设备列表', [['设备卡片', [
        ['打开设备', '点击设备卡片进入该设备详情，查看设备状态及任务入口。'],
      ]]]],
      ['device-detail', '设备详情', []],
      ['pin-task', '新建拍哪扫哪任务', [['拍摄与清洁', [
        ['拍摄', '拍摄当前地图内的区域。点停止或录满 15 秒后进入预览。'],
        ['预览', '默认播放，可暂停、继续、重拍或确认视频。'],
        ['位置匹配', '确认视频后，同步数据、提取环境特征并匹配地图位置。匹配完成后显示现场画面、地图目标位置和清洁范围。'],
        ['开始清洁', '机器人空闲时直接开始，任务进度页先显示「前往目标区域中」，到达后展示清洁进度。'],
        ['加入队列', '机器人忙碌时将任务加入队尾，自动滚动到新任务并高亮。机器人空闲后按顺序执行。'],
      ]]]],
    ]],
    ['normal', '任务管理', [
      ['clean-list', '清洁任务列表', [['列表操作', [
        ['任务分类', '可切换「本机任务」和「收藏任务」。当前分类为空时显示「暂无任务」。'],
        ['展示顺序', '本机任务、收藏任务和云端任务默认按创建日期从新到旧排列。同一天创建的任务沿用列表原有顺序。'],
        ['搜索任务', '搜索框常驻 tab 下方，按任务名称筛选当前 tab。切换 tab 后，按同一搜索词筛选新列表。'],
        ['新建任务', '点击右上角加号，进入新建清洁任务页。'],
        ['在线校验', '从新建入口进入时检查机器人是否在线。新建或编辑时，确认选区或保存任务前再次检查。离线时留在当前页，提示「机器人已离线，请检查机器人网络后重试。」已填内容保留。'],
        ['云端任务', '点击云朵进入云端任务列表，标题下方常驻搜索框。', [
          ['待下载', '点「下载」开始传输，卡片显示进度条、百分比和「暂停」。'],
          ['暂停与继续', '点「暂停」保留当前进度。点「继续」从该进度恢复下载。'],
          ['取消下载', '下载中或已暂停时可点「取消下载」，清除进度。再次下载从头开始。'],
          ['退出列表', '可随时返回清洁任务列表。进行中的任务在后台继续，已暂停的任务保持暂停。'],
          ['入口反馈', '云朵入口用数字角标显示正在下载的任务数。没有任务正在下载时隐藏提示。进入云端任务可查看每项进度。'],
          ['下载完成', '云端卡片显示「已下载」，任务加入「本机任务」，可从本机列表使用。'],
        ]],
        ['任务中', '当前任务卡片显示「任务中 ›」，点击进入任务进度页，可查看地图、轨迹和清洁进度，也可暂停、继续或取消任务。其他任务的启动按钮置灰，点击提示「机器人执行任务中，请取消后重试」。当前任务结束后恢复启动。'],
        ['更多操作', '点击任务卡片右上角「…」，可编辑、复制或删除任务。', [
          ['编辑任务', '点击整张任务卡片或菜单中的「编辑任务」，进入编辑页并回显已保存参数。任务执行中，或该任务所绑定的定时任务正在执行时，入口置灰。点击提示「任务正在执行，暂不支持编辑」。'],
          ['复制任务', '直接复制原配置，在本机任务中新增一条名称带「副本」的任务。'],
          ['删除任务', '弹出删除确认。任务正在执行时，提示删除后本次执行仍会继续，下次起不再执行。点「删除」确认，点「取消」保留任务。'],
        ]],
      ]]]],
      ['clean-create', '新建清洁任务', [
        ['任务名称', [
          ['默认名称', '预填「任务 N」。'],
          ['输入限制', '最多 30 个字符，右侧实时显示字数。'],
          ['达到上限', '右侧显示「30/30」。继续输入时，超出部分无法录入。删除部分字符后可继续输入。'],
        ]],
        ['清洁区域', [
          ['未选择', '显示「未选择区域」。'],
          ['已选择', '确认后显示「已选：地图名称 · N 个区域」。'],
          ['选择入口', '点击进入地图选择。'],
        ]],
        ['清洁模式', [
          ['默认项', '与机器端一致。'],
          ['选中样式', '蓝底表示选中。'],
          ['切换模式', '展示对应的方案和参数。'],
          ['调整档位', '点击参数行修改档位。机器端通过开关关闭参数，PuduLink 将「关闭」与各档位并列展示。'],
        ]],
        ['其他设置', [
          ['障碍物高度判定值', '当前值与标题同行，默认 7.5 cm。点击数值展开下拉单选，范围为 3.0–10.0 cm，每 0.5 cm 一档。'],
          ['问号说明', '点击标题旁的问号查看对应设置的说明。一次只展开一个气泡，点击空白处收起。'],
        ]],
        ['保存校验', [
          ['校验顺序', '点击「保存任务」后，依次校验机器人在线状态、任务名称、地图与清洁区域。首项未通过即停止并提示。'],
          ['机器人在线状态', '点击保存时先检查机器人是否在线。离线时提示「机器人已离线，请检查机器人网络后重试。」留在表单并保留已填内容。'],
          ['名称为空', '提示「请输入任务名称」并聚焦输入框。'],
          ['未选区域', '提示「请先选择地图与清洁区域」，滚动定位到入口，描边闪一次。'],
          ['保存成功', '返回清洁任务列表。'],
        ]],
        formExitNote,
      ]],
      ['clean-area', '新建清洁任务-选地图', [
        ['地图选择', [
          ['展示范围', '仅展示已上传至云端的地图。'],
          ['默认筛选', '显示全部楼层，搜索框为空。'],
          ['搜索与筛选', '输入地图名称或切换楼层时，列表按当前搜索词和楼层实时筛选。'],
          ['暂无地图', '云端没有已上传的地图时，显示「暂无地图」，提示「请先在机器人端上传地图」。「下一步」置灰。'],
          ['无匹配结果', '列表显示「未找到匹配的地图」。修改搜索词、点击搜索框内的 × 清空搜索词，或切换楼层后，列表重新筛选。'],
          ['单选状态', '首次新建时默认未选。重新进入地图列表时用单选状态回显当前选择。编辑时默认回显任务已保存的地图。'],
          ['已选地图定位', '进入地图列表时，若已选卡片未完整显示，则自动滚动到该卡片并聚焦。卡片已在可视范围内时，从列表顶部正常展示。'],
          ['无清洁区域', '卡片和单选框置灰，显示「必选元素未设置」。点击提示「{地图名称}没有清洁区域」，原选中地图保留。'],
          ['下一步校验', '未选地图时提示「请先选择地图」，选中后进入下一步：选择区域。'],
        ], 'sMapList'],
      ]],
      ['clean-area-pick', '新建清洁任务-选地图-选区域', [
        ['全局选择规则', [
          ['默认选择与排序', '首次进入或切换地图时，全选当前地图的区域，初始执行顺序沿用机器端智能排序。'],
          ['已选回显', '重进同一张已配置地图时，回显已选区域和执行顺序。'],
          ['选择同步', '地图和列表同步选区，底部更新已选数量和总面积。取消后，其余区域相对顺序不变。新增或重新勾选的区域排在末尾。'],
          ['步骤切换', '依次完成「选择区域」「调整顺序」「设置点位」。用「上一步」「下一步」切换，已选内容和顺序会保留。最后点「确认」返回任务表单并更新配置。'],
          ['返回地图列表', '任一步点击左上角返回，退出选区并回到地图列表，恢复进入选区前的配置。'],
        ], 'sAreaPick'],
        ['交互方式 1：地图选择区域', [
          ['默认视野', '进入选区页时，地图自动适配可视范围，完整显示所有清洁区域边界。'],
          ['调整地图视野', '地图可缩放，放大后可拖动查看局部。下拉选区面板可扩大地图视野。'],
          ['地图点选', '点击地图上的区域，未选则按点击顺序追加到清洁序列末尾，已选则取消。编号表示执行顺序。'],
          ['区域重叠', '点击重叠处，收起选区列表并打开候选面板。地图标出候选区域，面板按名称区分，已选项显示清洁序号。', [
            ['初始高度', '默认沿用原面板和底栏的总高度。原面板已收起时，按内容定高，完整显示标题、候选项和「确定」，无需滚动或拉伸。'],
            ['切换区域', '勾选或取消时，地图与列表同步更新选中状态和序号。'],
            ['收起面板', '点「确定」或面板外，恢复原选区布局并保留选择。'],
            ['右上角 ×', '关闭面板，恢复打开前的选区和清洁顺序。'],
          ]],
        ], 'sAreaPick'],
        ['交互方式 2：列表选择区域', [
          ['勾选和搜索', '用复选框逐项选中或取消。按区域名称搜索时保留已选结果。'],
          ['批量选择', '「全选」仅作用于筛选结果，按已选数量显示未选、部分选中或全选。'],
          ['面板伸缩', '面板有三档，拖动顶部手柄切换到相邻一档。', [
            ['地图与列表同屏（默认）', '地图在上，列表在下。上拉或点手柄展开列表，下拉进入地图全览。'],
            ['列表展开', '列表占据主要空间。下拉或点手柄回到同屏。'],
            ['地图全览', '收起列表，底部保留已选摘要和当前步骤的操作按钮。上拉手柄或点「展开」回到同屏。'],
          ]],
        ], 'sAreaPick'],
        ['步骤校验与设置', [
          ['选择区域', '点「下一步」时至少选一个区域。未选时保留当前步骤并提示。'],
          ['调整顺序', '按执行顺序显示已选区域。拖动卡片调整顺序，地图编号同步更新。如需增减区域，点「上一步」返回选择区域。'],
          ['设置点位', '返航点和维护点在同一页分组展示，各自单选。可从地图或列表点选，选中项显示勾选。', [
            ['返航点（必填）', '回显已配置的返航点，否则默认首个可用点。未选时点「确认」，留在本步骤并提示「请选择返航点」。'],
            ['维护点（选填）', '回显已配置的维护点。可选择一个，再点已选维护点可取消。'],
          ]],
        ], 'sAreaPick'],
      ]],
      ['clean-edit', '编辑清洁任务', [
        ['初始状态', [
          ['表单回显', '载入原任务的名称、地图、清洁区域及顺序、点位和清洁参数。'],
          ['区域摘要', '显示已选地图名称和区域数量。'],
        ]],
        ['保存校验', [
          ['校验顺序', '点击「保存任务」后，依次校验机器人在线状态、任务名称、地图与清洁区域。首项未通过即停止并提示，字段有误时定位到对应控件。'],
          ['机器人在线状态', '点击保存时先检查机器人是否在线。离线时提示「机器人已离线，请检查机器人网络后重试。」留在表单并保留已填内容。'],
          ['保存成功', '更新原任务并返回列表。'],
        ]],
        formExitNote,
      ]],
    ]],
    ['normal', '定时任务', [
      ['schedule-list', '定时任务列表', [['列表操作', [
        ['搜索任务', '列表视图常驻搜索框，搜索无结果时显示「未找到匹配的任务」。'],
        ['视图切换（新增）', '点右上角日历图标切换到日历，点同一位置的列表图标返回。', [
          ['列表视图', '默认以卡片展示定时任务，按执行时间从早到晚排列。有冲突的任务在执行时间旁显示黄色「时间冲突」，点标签跳到最近有冲突的日期。'],
          ['日历视图', '上方选择日期，下方按具体开始时间分组展示所选日期的任务。', [
            calendarVisibilityNote,
            ['日期标记', '周视图和月视图包含当月日期、非当前月日期、今天、选中日期，以及有已启用任务的日期。状态可叠加。', [
              ['当月日期', '显示常规日期数字。'],
              ['非当前月日期', '日期数字置灰。'],
              ['今天', '日期加细框。未选中时用蓝框，选中时用白框。'],
              ['选中日期', '以蓝底高亮。'],
              ['有已启用任务的日期', '日期下方显示圆点，选中时圆点为白色。'],
            ], '具体视觉展示以 UI 为准。'],
            ['展开与收起', '日历默认收起，仅显示选中日期所在的一周。点「展开」查看整月，点「收起」回到周视图。'],
            ['切换日期', '可直接点日期，或点「前一天」「后一天」逐日切换。两侧箭头切换月份。'],
            ['开始时间分组', '开始时间相同的任务归为一组。各组按开始时间从早到晚排列，同组任务沿用定时任务列表中的显示顺序。'],
            ['任务时段', '卡片上方显示开始和预计结束时间。关联多个清洁任务时累加预计时长，重复执行按次数计入。'],
            ['时间冲突', '若后开始的任务允许延迟，且等待时间未超过上限，则这组重叠任务不标黄。否则标黄，跨开始时间分组也适用。'],
            ['一条定时任务包含多个清洁任务', '合在同一条目，名称按已配置的执行顺序列出。包含扫地和洗地时，并排显示两种图标。'],
          ]],
        ]],
        ['新建任务', '点击右上角加号，进入新建定时任务页。'],
        ['在线校验', '从新建入口进入时检查机器人是否在线。新建或编辑定时任务时，点击「保存定时任务」再次检查。离线时留在当前页，提示「机器人已离线，请检查机器人网络后重试。」已填内容保留。'],
        ['编辑任务', '点击整张定时任务卡片、菜单中的「编辑任务」或日历任务条目进入编辑。执行中，菜单及日历的编辑入口置灰，点击卡片也会触发校验，点击提示「任务正在执行，暂不支持编辑」。'],
        ['删除任务', '在列表中通过卡片右上角「…」进入删除确认。定时任务正在执行时，提示删除后本次执行仍会继续，下次起不再执行。'],
      ]]]],
      ['schedule-calendar', '定时任务日历视图', [['日历操作', [
        calendarVisibilityNote,
        ['选择日期', '默认显示选中日期所在的一周。点「展开」查看整月。'],
        ['任务展示', '按开始时间分组显示任务，卡片内展示预计起止时间和「时间冲突」标签。'],
        ['编辑任务', '点击可编辑的任务卡片进入编辑页。'],
      ]]]],
      ['schedule-calendar-option-2', '日历展示方案 2', [['日历展示方案 2', [
        calendarVisibilityNote,
        ['时间轴', '左侧按整点显示刻度。无任务的整小时默认折叠，点虚线可展开。'],
        ['任务时段', '任务块从开始时间对应的位置起画，高度按预计时长等比例显示。卡片内显示起止时间，重叠任务并排。'],
        ['时间冲突', '沿用默认日历的冲突标签规则。'],
        ['编辑任务', '点击任务卡可编辑，执行中的编辑限制仍适用。'],
      ]]]],
      ['schedule-create', '新建定时任务', [
        ['执行任务', [
          ['默认状态', '未选清洁任务，清洁方式默认「覆盖清洁」，可切换为「巡检清洁」。'],
          ['已选回显', '在选择入口下方按执行顺序展示已选任务，重复加入的任务各占一项。拖动整张卡片排序，点击右上角 × 移除该项。'],
        ]],
        ['执行时间', [
          ['默认时间', '默认每天执行，开始时间显示「请选择」。'],
          ['时区提示', '开始时间下方显示时区提示。时区一致时隐藏。时区不一致时显示「将按机器人时区 {时区} 执行。」获取失败时显示「暂无法获取机器人时区，将按机器人时区执行。」'],
          ['每周执行', '可勾选执行日，保存时至少选择一天。'],
        ]],
        ['执行策略', [
          ['默认状态', '「限定清洁时长」和「允许延迟执行」均关闭。开启限定清洁时长后立即弹出时长选择器。未确认时长时显示「请选择」。允许延迟执行的最长等待时长默认为 30 分钟。'],
          ['清洁时长', '点击开关下方的「清洁时长」打开选择器，最少 10 分钟。点「确定」后更新时长，下方同步提示到时停止并返航。关闭选择器时保留原值。'],
          ['最长等待时长', '可从 30 分钟到 3 小时每半小时选一档。选项下方随选择更新最长等待时长，并提示超时处理。'],
          ['查看说明', '点击对应设置的问号，查看开启和关闭后的执行规则。'],
        ]],
        ['保存校验', [
          ['校验顺序', '依次检查机器人在线状态、清洁任务、重复规则、开始时间、清洁时长和时间冲突。发现第一项问题时停止保存并提示。写入前再次检查机器人是否在线。'],
          ['1. 机器人在线状态', '点击保存时先检查机器人是否在线。离线时提示「机器人已离线，请检查机器人网络后重试。」留在表单并保留已填内容。'],
          ['2. 清洁任务', '未选任务时提示「请先选择清洁任务」，滚动到入口并闪烁一次描边。'],
          ['3. 重复规则', '每周未选执行日时提示「请至少选择一天」。自定义日期未选全时打开日期选择器，结束日期早于开始日期时提示修正。'],
          ['4. 开始时间', '未选时打开开始时间选择器，并在弹窗上方提示「请选择开始时间」。'],
          ['5. 清洁时长', '开启限定清洁时长后，未选时打开时长选择器，并提示「请选择清洁时长」。少于 10 分钟时提示「最小持续时间为 10 分钟」。'],
          ['6. 时间冲突', '前面的校验通过后检查排程。发现冲突时弹出「时间冲突」，需二次确认。点击「确认」后再次检查机器人是否在线，通过后保存。点击「取消」留在表单并保留已填内容。'],
          ['保存成功', '保存为已启用的定时任务并返回列表。'],
        ]],
        formExitNote,
      ]],
      ['schedule-create-no-clean-task', '新建定时任务（无清洁任务）', [
        ['快速新建', [
          ['初始状态', '先展示新建定时任务页，清洁任务入口显示「未选择」。'],
          ['进入条件', '当前没有可用清洁任务时，点击「选择清洁任务」，进入新建清洁任务页。'],
          ['保存清洁任务', '通过清洁任务校验后，返回原定时任务表单，自动选中新建的清洁任务。'],
          ['返回定时任务', '退出清洁任务表单后回到原定时任务配置，仍可继续选择清洁任务。'],
        ]],
        formExitNote,
      ]],
      ['schedule-edit', '编辑定时任务', [
        ['编辑与保存', [
          ['初始状态', '回显原任务的开始时间、重复规则、清洁任务及执行顺序、清洁方式和执行策略。'],
          ['保存校验', '与新建一致，依次检查机器人在线状态、清洁任务、重复规则、开始时间、清洁时长和时间冲突。首项未通过即停止并提示。时间冲突校验仅适用于已启用任务，发现冲突需二次确认。写入前再次检查机器人是否在线。'],
          ['保存成功', '更新原任务并保留原启用状态，返回列表。'],
        ]],
        formExitNote,
      ]],
      ['schedule-bind', '选择清洁任务', [
        ['选择状态', [
          ['初始状态', '搜索框为空，回显表单中已确认的任务及执行序号。'],
          ['搜索结果', '按任务名称筛选，已选顺序保留。无匹配时显示「没有匹配的清洁任务」。'],
          ['未选', '可选任务显示未勾选状态，点击后加入执行顺序。'],
          ['已选', '卡片右上角显示该任务已选次数。点击卡片取消该任务的全部选中。'],
          ['置灰', '地图无法连通时任务置灰，点击显示原因弹窗。'],
        ]],
        ['增减与确认', [
          ['添加一次', '点「＋」在顺序末尾再加入一次。最多 5 个执行项，重复加入计入上限。'],
          ['达到上限', '已有 5 个执行项时，「＋」置灰。点击置灰的「＋」或因满额而置灰的任务，提示「最多选择 5 个清洁任务」。移除一项后可继续添加。'],
          ['移除一次', '点「－」移除该任务的最后一次。'],
          ['确认选择', '点击「确认」将选择带回定时任务表单，在「执行任务」区可拖拽排序。'],
          ['返回表单', '点左上角「返回」，本次未确认的选择不带回表单。'],
        ]],
      ]],
    ]],
    ['exception', '清洁任务', [
      ['clean-offline-create', '新建时机器人离线', [
        ['触发条件', '机器人离线时点击新建入口。'],
        ['提示', '留在列表，提示「机器人已离线，请检查机器人网络后重试。」'],
      ]],
      ['clean-delete-confirm', '删除任务确认', [
        ['触发条件', '点击任务卡片右上角「…」，选择「删除任务」。'],
        ['弹窗文案', '标题为「删除任务？」。正文显示实际任务名，例如：将删除“大厅日常扫地”任务，且无法恢复。'],
        ['操作结果', [
          ['「删除」按钮', '移除该任务并提示「任务已删除」。'],
          ['「取消」或 ×', '关闭弹窗，保留任务。'],
        ]],
      ]],
      ['clean-edit-running', '执行中无法编辑', [
        ['触发条件', '清洁任务正在执行，或其绑定的定时任务正在执行。执行期间包括前往清洁区域、清洁中、暂停中、收水中、探索中和返航中。'],
        ['操作结果', '编辑入口置灰，点击提示「任务正在执行，暂不支持编辑」，留在当前页面。执行结束后可编辑。'],
      ]],
      ['clean-delete-running', '删除执行中的任务', [
        ['触发条件', '在正在执行的任务卡片中选择「删除任务」。'],
        ['弹窗文案', '标题为「删除任务？」。正文为「该任务正在执行。删除后，本次执行仍会继续，下次起不再执行。」'],
        ['操作结果', '点「删除」移除任务，当前执行继续。点「取消」或右上角 ×，关闭弹窗并保留任务。'],
      ]],
      ['clean-map-empty', '暂无地图', [
        ['触发条件', '进入「选择地图」时，云端没有已上传的地图。'],
        ['页面状态', '显示「暂无地图」和「请先在机器人端上传地图」。底部「下一步」置灰，可返回任务表单。'],
      ]],
      ['clean-map-unselected', '未选择地图', [
        ['触发条件', '在「选择地图」页未选中任何地图，点击「下一步」。'],
        ['操作结果', '留在地图选择页，居中提示「请先选择地图」。'],
        ['重新校验', '选中一张地图后，再点「下一步」，进入「选择清洁区域」。'],
      ]],
      ['clean-missing-area', '未选择地图与清洁区域', [
        ['触发条件', '新建或编辑清洁任务时，尚未选定地图与清洁区域，点击「保存任务」。'],
        ['操作结果', [
          ['提示', '留在当前表单，居中提示「请先选择地图与清洁区域」。'],
          ['页面定位', '滚动到「地图与清洁区域」入口，描边闪一次，保留已填写内容。'],
        ]],
        ['重新校验', '选择地图与清洁区域并确认后，返回表单，再次点击「保存任务」。'],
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
      ['schedule-offline-create', '新建时机器人离线', [
        ['触发条件', '机器人离线时点击新建入口。'],
        ['提示', '留在列表，提示「机器人已离线，请检查机器人网络后重试。」'],
      ]],
      ['schedule-offline-save', '提交时机器人离线（新建+编辑）', [
        ['触发条件', '新建或编辑时，确认选择或保存任务前检测到机器人离线。'],
        ['提示', '留在当前页，保留已填内容，提示「机器人已离线，请检查机器人网络后重试。」'],
      ]],
      ['schedule-edit-running', '执行中无法编辑', [
        ['触发条件', '定时任务正在执行。执行期间包括前往清洁区域、清洁中、暂停中、收水中、探索中和返航中。'],
        ['操作结果', '编辑入口置灰，点击提示「任务正在执行，暂不支持编辑」，留在当前页面。执行结束后可编辑。'],
      ]],
      ['schedule-delete-running', '删除执行中的任务', [
        ['触发条件', '在正在执行的任务卡片中选择「删除任务」。'],
        ['弹窗文案', '标题为「删除定时任务？」。正文为「该任务正在执行。删除后，本次执行仍会继续，下次起不再执行。」'],
        ['操作结果', '点「删除」移除任务，当前执行继续。点「取消」或右上角 ×，关闭弹窗并保留任务。'],
      ]],
      ['schedule-map-disconnected', '地图无法连通', [
        ['触发条件', '选择清洁任务时，点选的任务与已选任务之间没有共用的电梯或切换点。'],
        ['操作结果', [
          ['弹窗反馈', '显示「地图无法连通」，保留已选任务和执行顺序。', [
            ['「我知道了」按钮', '关闭弹窗，留在清洁任务选择页。'],
          ]],
        ]],
        ['重新校验', '选择可连通的任务，或在机器人端编辑相关地图后重试。每次点选都会检查是否可加入。'],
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
        ['触发条件', '开启「限定清洁时长」后，在时长弹窗中选择少于 10 分钟的时长并点击「确定」。'],
        ['操作结果', [
          ['提示', '居中显示「最小持续时间为 10 分钟」。'],
          ['弹窗状态', '保持打开，表单保留上次确认的时长。'],
        ]],
        ['重新校验', '滚动选择至少 10 分钟，再点「确定」，弹窗关闭，表单更新为新时长。'],
      ]],
      ['schedule-missing-task', '未选择清洁任务', [
        ['触发条件', '定时任务没有已选的清洁任务时，点击「保存定时任务」。'],
        ['操作结果', [
          ['提示', '留在定时任务表单，居中提示「请先选择清洁任务」。'],
          ['页面定位', '滚动到「选择清洁任务」入口，蓝色描边闪一次。'],
        ]],
        ['重新校验', '点「选择清洁任务」，完成选择并确认后返回表单，再点击「保存定时任务」。'],
      ]],
    ]],
  ];
  const schedulePageOrder = [
    'schedule-list', 'schedule-calendar', 'schedule-calendar-option-2',
    'schedule-create', 'schedule-create-no-clean-task', 'schedule-bind', 'schedule-edit',
  ];
  const exceptionPages = [
    ['清洁任务列表', ['clean-offline-create', 'clean-edit-running', 'clean-delete-confirm', 'clean-delete-running']],
    ['新建与编辑清洁任务', ['clean-missing-area', 'clean-offline-save', 'clean-discard']],
    ['选择地图', ['clean-map-empty', 'clean-map-unselected']],
    ['定时任务列表', ['schedule-offline-create', 'schedule-edit-running', 'schedule-delete-running']],
    ['选择清洁任务', ['schedule-map-disconnected']],
    ['新建与编辑定时任务', ['schedule-missing-task', 'schedule-timezone-mismatch', 'schedule-timezone-unavailable', 'schedule-min-duration', 'schedule-offline-save', 'schedule-time-conflict']],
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

  function renderNotes() {
    select('#reviewNotes').innerHTML = active.notes
      .filter(([, , screen]) => !screen || screen === currentScreen)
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

  document.addEventListener('pudulink-screen', ({ detail: { screen, mode, editing, quickClean, scheduleNoCleanPreview, scheduleView, scheduleCalendarOptionTwo } }) => {
    currentScreen = screen;
    if (navigating) return;
    const form = quickClean || (mode === 'sched' && scheduleNoCleanPreview) ? 'schedule-create-no-clean-task'
      : mode === 'pin' ? 'pin-task' : `${mode === 'sched' ? 'schedule' : 'clean'}-${editing ? 'edit' : 'create'}`;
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
