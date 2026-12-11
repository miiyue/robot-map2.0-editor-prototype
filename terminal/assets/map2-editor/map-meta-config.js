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
    const requiredElements = [
        { type: 'parking-lot', label: '停车场', match: element => element.type === 'parking-lot' && !element.parkingParentId },
        { type: 'clean', label: '清洁区域', match: element => element.type === 'clean' },
        { type: 'return-point', label: '返航点', match: element => element.type === 'return-point' }
    ];
    function getMissingRequiredElements(elements) {
        return requiredElements.filter(requirement => !elements.some(requirement.match));
    }

    const ROBOT_FOOTPRINT_POINT_TYPES = new Set(['return-point', 'map-switch', 'maintenance-point']);
    function renderRobotPointFootprint(type, rotation, color, { length, width }) {
        if (!ROBOT_FOOTPRINT_POINT_TYPES.has(type)) return '';
        const directed = type !== 'maintenance-point';
        const heading = directed ? rotation + 90 : 0;
        return `<span class="robot-point-footprint ${directed ? 'directed' : ''}" aria-hidden="true" style="inline-size:${width}px;block-size:${length}px;color:${color};transform:translate(-50%,-50%) rotate(${heading}deg)"></span>`;
    }

    const presetMapOutline = '24,67 57,67 57,74 671,74 671,59 703.5,59 703.5,253 668,253 668,354 683.5,368 683.5,377 666,377 666,446 586,446 586,381.5 573,381.5 573,393 161.5,393 161.5,384.5 144.5,384.5 144.5,355.5 133,355.5 133,348.5 123,348.5 123,360.5 64,360.5 64,342.5 57,342.5 57,348 47.5,348 47.5,355.5 41,355.5 41,163 24,163';
    const presetObstacles = [
        [49,130,60,144], [121,130,133,144], [227,130,238,144], [308,130,319,144],
        [392,130,403,144], [490,130,501,144], [578,130,590,144],
        [43,239,59,250], [124,243,135,256],
        [222,245,233,258], [308,245,319,258], [398,245,409,258], [488,245,499,258],
        [222,268,233,281], [308,268,319,281], [398,268,409,281], [488,268,499,281], [577,268,589,281]
    ];
    const outlinePoints = presetMapOutline.split(' ').map(pair => pair.split(',').map(Number));

    const rect = (x1, y1, x2, y2) => [{x:x1,y:y1}, {x:x2,y:y1}, {x:x2,y:y2}, {x:x1,y:y2}];
    function pointPlacementConflict(app, point, bodySize, pointType) {
        if (point?.shape !== 'point') return '';
        const rotate = (corners, x, y, degrees) => {
            const angle = degrees * Math.PI / 180;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            return corners.map(p => ({ x:x + p.x * cos - p.y * sin, y:y + p.x * sin + p.y * cos }));
        };
        const hasFootprint = ROBOT_FOOTPRINT_POINT_TYPES.has(point.type);
        const width = hasFootprint ? bodySize.width : 2;
        const length = hasFootprint ? bodySize.length : 2;
        const heading = point.type === 'maintenance-point' ? 0 : (Number(point.rotation) || 0) + (point.type === 'map-switch' ? 90 : 0);
        const footprint = rotate(rect(-width / 2, -length / 2, width / 2, length / 2), point.x, point.y, heading);
        const inside = (p, polygon) => app.pointInPolygon(p.x, p.y, polygon);
        const edges = (polygon, closed = true) => polygon.slice(0, closed ? polygon.length : -1)
            .map((p, i) => [p, polygon[(i + 1) % polygon.length]]);
        const footprintEdges = edges(footprint);
        const touches = (polygon, closed = true) => edges(polygon, closed).some(ab =>
            footprintEdges.some(cd => app.getSegmentIntersection(...ab, ...cd)));
        const overlaps = (polygon, closed = true) => polygon.some(p => inside(p, footprint))
            || (closed && footprint.some(p => inside(p, polygon)))
            || touches(polygon, closed);
        const type = getMapConflictType(app, touches, overlaps);
        return type ? `${pointType}与${type}重叠，请调整位置` : '';
    }

    function mapCollisionGeometry(app) {
        const geometry = [];
        const add = (type, points, area = true, closed = true) => geometry.push({type, points, area, closed});
        const map = app.grid.querySelector('.supermarket-map');
        if (map?.offsetWidth && map.offsetHeight) {
            const scale = Math.min(map.offsetWidth / 724, map.offsetHeight / 543);
            const left = map.offsetLeft - 362 * scale;
            const top = map.offsetTop - 271.5 * scale;
            const project = (x, y) => ({ x:left + x * scale, y:top + y * scale });
            add('墙体', outlinePoints.map(([x, y]) => project(x, y)), false);
            for (const bounds of presetObstacles) {
                add('障碍物', rect(...bounds).map(p => project(p.x, p.y)));
            }
        }
        const removedCars = app.state.aiRemovedBaseCarIds || [];
        for (const car of app.getAiBaseCarSpecs()) {
            if (!removedCars.includes(car.sourceId)) add('障碍物', rect(car.x, car.y, car.x + car.width, car.y + car.height));
        }
        for (const area of app.state.elements) {
            if (area.type !== 'forbidden') continue;
            if (area.shape === 'circle') {
                const rx = area.width / 2;
                const ry = area.height / 2;
                add('禁区', Array.from({length:48}, (_, i) => {
                    const angle = i * Math.PI / 24;
                    return { x:area.x + rx * (1 + Math.cos(angle)), y:area.y + ry * (1 + Math.sin(angle)) };
                }));
            } else if (area.shape === 'rect') {
                add('禁区', rect(area.x, area.y, area.x + area.width, area.y + area.height));
            } else {
                const anchors = app.getAnchors(area);
                const closed = Boolean(area.closed);
                const boundary = closed && anchors.length > 2 && area.controls?.length
                    ? app.sampleCurvePath([...anchors, anchors[0]], area.controls, 12)
                    : anchors;
                if (boundary.length >= 2) add('禁区', boundary, true, closed);
            }
        }
        return geometry;
    }

    function getMapConflictType(app, touches, overlaps) {
        return mapCollisionGeometry(app).find(zone => (zone.area ? overlaps : touches)(zone.points, zone.closed))?.type || '';
    }

    function routeSegmentConflict(app, geometry, c, d, radius) {
        const distance = (p, a, b) => app.pointToSegmentDistance(p.x, p.y, a.x, a.y, b.x, b.y);
        const minX = Math.min(c.x, d.x) - radius;
        const minY = Math.min(c.y, d.y) - radius;
        const maxX = Math.max(c.x, d.x) + radius;
        const maxY = Math.max(c.y, d.y) + radius;
        return geometry.find(({points, area, closed}) => {
            for (let i = 0; i < points.length - Number(!closed); i++) {
                const a = points[i], b = points[(i + 1) % points.length];
                if (Math.max(a.x,b.x) < minX || Math.min(a.x,b.x) > maxX
                    || Math.max(a.y,b.y) < minY || Math.min(a.y,b.y) > maxY) continue;
                if (app.getSegmentIntersection(a,b,c,d)
                    || Math.min(distance(a,c,d), distance(b,c,d), distance(c,a,b), distance(d,a,b)) <= radius) return true;
            }
            return area && closed && (app.pointInPolygon(c.x,c.y,points) || app.pointInPolygon(d.x,d.y,points));
        })?.type;
    }

    function teachingRouteConflict(app, points, width) {
        if (points.length < 2) return '';
        const geometry = mapCollisionGeometry(app);
        for (let i = 1; i < points.length; i++) {
            const type = routeSegmentConflict(app, geometry, points[i - 1], points[i], width / 2);
            if (type) return `示教路径与${type}重叠，请调整路径`;
        }
        return '';
    }

    function teachingRouteConflictSections(app, anchors, width, controls = []) {
        if (anchors.length < 2) return [];
        const geometry = mapCollisionGeometry(app);
        const sections = [];
        for (let i = 1; i < anchors.length; i++) {
            const endpoints = [anchors[i - 1], anchors[i]];
            const control = controls[i - 1];
            const points = control ? app.sampleCurvePath(endpoints, [control], 12) : endpoints;
            if (points.slice(1).some((end, index) => routeSegmentConflict(app, geometry, points[index], end, width / 2))) {
                sections.push(points);
            }
        }
        return sections;
    }

    function renderTeachingRouteDirection(points, color, finished = true) {
        if (!points.length) return '';
        const segments = points.slice(1).map((end, i) => {
            const start = points[i];
            return { start, end, length:Math.hypot(end.x - start.x, end.y - start.y) };
        }).filter(segment => segment.length > 0);
        const length = segments.reduce((sum, segment) => sum + segment.length, 0);
        const marker = ({ x, y }, label, offset) =>
            `<circle cx="${x}" cy="${y}" r="4" fill="${color}" stroke="white"/><text x="${x}" y="${y + offset}" text-anchor="middle" font-size="13" font-weight="700" fill="${color}" stroke="white" stroke-width="3" stroke-linejoin="round" paint-order="stroke">${label}</text>`;
        const arrows = [];
        const count = length ? Math.max(1, Math.min(4, Math.floor(length / 100))) : 0;
        for (let i = 1; i <= count; i++) {
            let remaining = length * i / (count + 1);
            for (const {start, end, length:segmentLength} of segments) {
                if (remaining > segmentLength) {
                    remaining -= segmentLength;
                    continue;
                }
                const fraction = remaining / segmentLength;
                const x = start.x + (end.x - start.x) * fraction;
                const y = start.y + (end.y - start.y) * fraction;
                const angle = Math.atan2(end.y - start.y, end.x - start.x) * 180 / Math.PI;
                arrows.push(`<path class="teaching-route-arrow" d="M-7,-6L7,0L-7,6L-4,0Z" transform="translate(${x} ${y}) rotate(${angle})" fill="${color}" stroke="white" stroke-width="1.4" stroke-linejoin="round"/>`);
                break;
            }
        }
        return `<g pointer-events="none">${arrows.join('')}${marker(points[0], '起点', -10)}${finished && length ? marker(points.at(-1), '终点', 19) : ''}</g>`;
    }

    window.CR_MAP_META = { models: MAP_META_MODELS, scenes: MAP_META_SCENES, getMissingRequiredElements, renderRobotPointFootprint, presetMapOutline, pointPlacementConflict, teachingRouteConflict, teachingRouteConflictSections, renderTeachingRouteDirection };
})();
