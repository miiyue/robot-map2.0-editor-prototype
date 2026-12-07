(() => {
    const MAP_META_MODELS = {
        retail: { name: '零售商超模型', icon: '🛒', usage: '适用于零售商超场景', effect: '对地灯、低矮底座、线缆、地毯等有更好的识别效果' },
        garage: { name: '室内停车场模型', icon: '🅿️', usage: '适用于地库场景', effect: '对地库减速带、挡车器、电车充电线等有更好的识别效果' },
        residential: { name: '住宅模型', icon: '🏢', usage: '适用于社区物业场景', effect: '对小地垫等有更好的识别能力' },
        general: { name: '通用模型', icon: '•••', usage: '适用于交通枢纽、酒店、文娱体育、教育、医疗场所及其他未覆盖场景', effect: '可自动识别常见的障碍物与污渍' },
        industrial: { name: '工业模型', icon: '🏭', usage: '适用于工业场景', upcoming: true },
        warehouse: { name: '仓储模型', icon: '📦', usage: '适用于仓储物流场景', upcoming: true },
        outdoor: { name: '户外模型', icon: '🌳', usage: '适用于户外场景', upcoming: true }
    };
    const MAP_META_SCENES = [
        { name: '零售商超', icon: '🛒', description: '综合超市、便利店、药妆店等室内零售环境', model: 'retail', recommendedMethod: '3D 激光 + Marker' },
        { name: '室内停车场', icon: '🅿️', description: '住宅、商场或办公楼的室内停车场', model: 'garage' },
        { name: '社区物业', icon: '🏢', description: '写字楼、住宅社区及公共楼宇', model: 'residential' },
        { name: '酒店', icon: '🏨', description: '酒店、公寓等住宿场所' },
        { name: '餐饮', icon: '🍽️', description: '餐厅、食堂等用餐场所' },
        { name: '工业', icon: '🏭', description: '工厂、生产车间等工业作业环境' },
        { name: '仓储物流', icon: '📦', description: '仓库、配送中心、物流中心等仓储环境' },
        { name: '交通枢纽', icon: '🚉', description: '机场、火车站、客运站等交通场所' },
        { name: '户外', icon: '🌳', description: '户外停车场、园区道路、广场等开放区域' },
        { name: '文娱体育', icon: '🏟️', description: '健身房、体育馆、会所及文化场馆' },
        { name: '教育', icon: '🏫', description: '学校、培训机构等教学场所' },
        { name: '医疗场所', icon: '🏥', description: '综合医院、专科医院、医疗中心等医疗场所' },
        { name: '其他', icon: '•••', description: '以上分类均不适用的场景' }
    ];
    window.CR_MAP_META = { models: MAP_META_MODELS, scenes: MAP_META_SCENES };
})();
