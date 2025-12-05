// 模拟AI评分结果 - 详实导师版，增加缺口分析和教育意义评语
export const mockAIAnalysis = (site: string, text: string): any => {
  // 第一步：有效性核查 - 视觉安检门优先
  // 检查文本是否有效
  if (!text || text.length < 10 || /^[a-zA-Z0-9]{1,9}$/.test(text) || /^[\s　]*$/.test(text)) {
    return {
      is_valid: false,
      rejection_reason: "作业内容过于简单或无法识别，请认真填写你的历史探究感悟（至少10字）。",
      grade: "",
      features: "文本内容简短或无法识别",
      keywords: "",
      verdict: "",
      details: "",
      visual_description: "文本内容无效",
      scores: {
        materialism: 0,
        spacetime: 0,
        evidence: 0,
        interpretation: 0,
        patriotism: 0
      }
    };
  }
  
  // 智能检查是否为乱码或无意义字符
  const meaninglessChars = ["asdf", "qwerty", "123456", "一二三四五", "哈哈哈", "啦啦啦", "测试"];
  const isMeaningless = meaninglessChars.some(char => {
    const count = (text.toLowerCase().match(new RegExp(char.toLowerCase(), 'g')) || []).length;
    return count > 1 || (count === 1 && text.length < 20);
  });
  
  if (isMeaningless) {
    return {
      is_valid: false,
      rejection_reason: "检测到作业内容可能为乱码或无意义字符，请认真完成历史探究作业。",
      grade: "",
      features: "疑似乱码或无意义内容",
      keywords: "",
      verdict: "",
      details: "",
      visual_description: "疑似乱码内容",
      scores: {
        materialism: 0,
        spacetime: 0,
        evidence: 0,
        interpretation: 0,
        patriotism: 0
      }
    };
  }
  
  // 模拟图片违规检测 - 视觉优先原则
  // 这里我们假设所有提交都有有效图片，但在实际系统中会有真实的图片分析
  const visual_description = "一张历史遗址的照片，展示了古代建筑遗迹";
  
  // 第二步：素养评分与详实反馈 - 导师模式，增加缺口分析
  // 即使作业写得简单，评语也要非常详实、有教育意义
  
  // 智能检查相关性
  let hasRelevantKeywords = false;
  const relevantKeywords: Record<string, string[]> = {
    "龟兹": ["龟兹", "苏巴什", "佛寺", "佛塔", "佛教", "壁画", "丝路", "丝绸之路", "西域"],
    "楼兰": ["楼兰", "罗布泊", "沙漠", "古城", "遗址", "雅丹", "丝路", "丝绸之路", "西域"],
    "敦煌": ["敦煌", "长城", "汉长城", "烽火台", "戍边", "丝路", "丝绸之路", "西域", "边塞"]
  };
  
  let siteKey = "";
  for (const [key, keywords] of Object.entries(relevantKeywords)) {
    if (site.includes(key)) {
      siteKey = key;
      hasRelevantKeywords = keywords.some(keyword => text.includes(keyword));
      break;
    }
  }
  
  // 语义理解增强
  if (!hasRelevantKeywords) {
    const semanticChecks: Record<string, RegExp[]> = {
      "龟兹": [
        /佛教.*传播|佛法.*交流|西域.*宗教|古代.*寺庙|佛法.*文化/,
        /土坯.*建筑|古代.*佛塔|宗教.*遗迹|丝绸.*佛教/
      ],
      "楼兰": [
        /沙漠.*古城|干旱.*遗址|古代.*贸易|丝绸之路.*重镇/,
        /罗布泊.*文明|绿洲.*消失|古代.*城市|沙漠.*遗迹/
      ],
      "敦煌": [
        /古代.*防御|长城.*建筑|汉代.*边防|烽火台.*系统/,
        /边疆.*防御|军事.*设施|古代.*城墙|边防.*工程/
      ]
    };
    
    if (siteKey && semanticChecks[siteKey] && 
        semanticChecks[siteKey].some(regex => regex.test(text))) {
      hasRelevantKeywords = true;
    }
  }
  
  // 相关性检查进一步优化
  if (!hasRelevantKeywords) {
    const hasBasicHistoryElements = /历史|古代|遗址|文物|探究|发现|考察|参观|文化|背景|意义/.test(text) &&
                                   text.length > 30;
    
    if (hasBasicHistoryElements) {
      // 不完全匹配但包含历史探究元素，给予评分但提醒改进
      return {
        is_valid: true,
        grade: "C",
        features: "包含历史探究元素，但与所选遗址的关联性不够明确",
        keywords: "历史探究，文化考察",
        verdict: "内容与历史探究相关，但与所选遗址的具体关联不够明确。",
        details: "你的作业展示了对历史探究的兴趣，但与所选的" + site + "的具体关联性不够明确。建议增加更多关于该遗址的特定历史背景、建筑特征或文化意义的描述。",
        comment_title: "历史探究意识初现，需加强针对性",
        visual_description: visual_description,
        scores: {
          materialism: 3,
          spacetime: 2,
          evidence: 3,
          interpretation: 2,
          patriotism: 3
        },
        detailed_review: {
          summary: "你对历史探究表现出一定的兴趣，作业包含了基本的历史思考元素。然而，与所选遗址的具体关联不够明确，缺乏针对性的分析和描述。",
          strengths: "✅ 具备基本的历史探究意识\n✅ 能够描述一些历史相关的内容\n✅ 文字表达较为清晰",
          weaknesses: "⚠️ 与所选遗址的具体关联性不够明确\n⚠️ 缺乏对遗址特定历史背景的分析\n⚠️ 历史解释深度不足",
          advice: "建议深入了解所选遗址的特定历史背景、建筑特征和文化意义，将你的观察和思考与这些具体内容紧密结合，提高作业的针对性和深度。"
        }
      };
    } else {
      return {
        is_valid: false,
        rejection_reason: "提交的内容似乎与所选的历史遗址（" + site + "）的关联性不够明确，请确保你的探究内容紧扣该遗址的历史主题。",
        grade: "",
        features: "内容与所选历史遗址关联性不够明确",
        keywords: "",
        verdict: "",
        details: "",
        visual_description: visual_description,
        scores: {
          materialism: 0,
          spacetime: 0,
          evidence: 0,
          interpretation: 0,
          patriotism: 0
        }
      };
    }
  }
  
  // 第三步：详细评分和缺口分析 - 核心改进部分
  if (site.includes("龟兹")) {
    // 案例A：优等生作业（全能六边形战士）
    if (text.includes("鸠摩罗什") && text.includes("中西文化交融") && text.includes("安西都护府")) {
      return {
        is_valid: true,
        grade: "A",
        features: "土坯建筑群，明显的佛塔遗迹，有佛龛孔洞，位于河岸附近",
        keywords: "佛教，佛塔，佛龛，文化融合，苏巴什",
        verdict: "完美展现了龟兹作为丝路佛教中心的历史地位！",
        details: "图片与文字高度匹配，准确捕捉了苏巴什佛寺的核心建筑特征。史实零错误，对龟兹佛教文化的阐述有深度，展现了卓越的历史认知。",
        comment_title: "🏅 具备深厚家国情怀的少年史学家",
        visual_description: visual_description,
        scores: {
          materialism: 5,
          spacetime: 5,
          evidence: 5,
          interpretation: 5,
          patriotism: 5
        },
        detailed_review: {
          summary: "晓明同学，你的这份作业堪称范本！你不仅精准识别了苏巴什佛寺的宗教功能，更将其置于\"丝绸之路\"和\"安西都护府\"的大历史背景下，体现了极佳的时空观念和史料实证能力。",
          strengths: "✅ **史料实证 (5分)**：准确提到了\"鸠摩罗什\"和\"苏巴什佛寺\"，图文完美对应。\n✅ **家国情怀 (5分)**：结尾关于文化遗产保护的感悟非常真挚，升华了主题。\n✅ **历史解释 (5分)**：理解了龟兹作为\"中西文化交融中心\"的历史定位。",
          weaknesses: "无明显硬伤，非常完美！",
          advice: "推荐阅读《大唐西域记》中关于龟兹的记载，看看玄奘法师眼中的龟兹和你看到有什么不同？"
        }
      };
    }
    
    // 中等生作业示例 - 只有废墟、拜佛、人来人往的简单描述
    if (text.includes("废墟") && text.includes("拜佛") && text.includes("人来人往")) {
      return {
        is_valid: true,
        grade: "C+",
        features: "土坯建筑群，疑似佛教建筑遗迹",
        keywords: "废墟，拜佛，人来人往",
        verdict: "观察准确但有待深挖的探索者",
        details: "你准确识别了遗址的基本功能，但缺乏对其历史背景和文化意义的深入分析。",
        comment_title: "😐 观察准确但需深化思考的探索者",
        visual_description: visual_description,
        scores: {
          materialism: 3,
          spacetime: 2,
          evidence: 4,
          interpretation: 2,
          patriotism: 3
        },
        detailed_review: {
          summary: "同学，你上传的图片非常准确，通过画面捕捉到了龟兹故城（苏巴什佛寺）的荒凉与宏大，这点值得肯定！你的文中没有出现\"军事堡垒\"这种常见的误判，正确指出了其\"寺庙\"的功能，说明你具备了基础的**史料实证**能力。但是，你的文字描述略显单薄，像是一篇游记感悟，缺乏历史学科应有的**厚度**。面对这样一座伟大的遗址，我们不仅要感叹时光飞逝，更要读懂它背后的文明密码。",
          strengths: "✅ **定性准确**：明确指出这是\"用来拜佛的\"寺庙，避开了\"烽火台/城堡\"的视觉误区，这一点非常棒！\n✅ **唯物史观萌芽**：感叹\"缺水的地方修大房子\"，朴素地触及了地理环境与人类工程能力的矛盾。",
          weaknesses: "⚠️ **核心名词缺失**：你的作文中缺少了龟兹的灵魂人物——**鸠摩罗什**。他是中国佛教史上最伟大的翻译家之一，曾在这里讲经。如果缺少了他，龟兹就只是一堆土墙。\n⚠️ **文化视野局限**：你提到了\"人来人往\"，但没点明这些人是谁。其实他们是东西方往来的**僧侣、商贾**。这里是**丝绸之路**的枢纽，也是**安西都护府**的治所，是政治与文化的高地，不仅仅是\"拜佛\"那么简单。",
          advice: "建议你不要只看\"废墟\"本身。去搜索一下纪录片**《河西走廊》**或**《新丝绸之路》**中关于龟兹的片段。下次尝试在作文里用上**\"中西交融\"**、**\"梵音\"**、**\"翻译家\"**这些词，你的文章瞬间就会变得高大上起来！"
        }
      };
    }
    
    // 其他龟兹相关作业的详细评价
    return generateDetailedReviewForSite("龟兹", text);
  } else if (site.includes("楼兰")) {
    // 案例B：中等生作业（偏科/观察浮于表面）
    if (text.includes("土堆") && text.includes("风特别大") && text.includes("缺水") && text.includes("导游说")) {
      return {
        is_valid: true,
        grade: "C",
        features: "雅丹地貌，土坯墙，盐壳地面",
        keywords: "荒凉，断壁残垣，驼铃声，保护",
        verdict: "基本准确描述了楼兰的历史风貌，但缺乏深度分析。",
        details: "图片与文字匹配，准确反映了楼兰故城的荒凉景象。史实基本准确，但对楼兰在丝绸之路上的战略地位阐述可以更加深入。",
        comment_title: "😐 观察准确但需深化思考的探险者",
        visual_description: visual_description,
        scores: {
          materialism: 3,
          spacetime: 2,
          evidence: 4,
          interpretation: 2,
          patriotism: 1
        },
        detailed_review: {
          summary: "大力同学，你上传的照片非常真实地反映了楼兰的雅丹地貌，说明你确实进行了观察。你也正确指出了\"环境恶化导致文明消亡\"这一唯物主义观点。但是，你的描述略显口语化，缺乏对楼兰在丝路枢纽地位的分析。",
          strengths: "✅ **史料实证 (4分)**：图片选择正确，描述了雅丹地貌特征。\n✅ **唯物史观 (3分)**：朴素地认识到了地理环境对人类文明的制约作用。",
          weaknesses: "⚠️ **历史解释 (2分)**：楼兰仅仅是\"荒凉\"吗？它曾是\"丝路咽喉\"，这点在文中未体现。\n⚠️ **用词贫乏**：全文多为大白话，缺乏\"西域\"、\"枢纽\"等历史术语。",
          advice: "建议搜索关键词\"楼兰美女\"或\"汉代驿站\"，思考一下：为什么这么恶劣的地方，当年汉朝还要派兵驻守？"
        }
      };
    }
    
    // 其他楼兰相关作业的详细评价
    return generateDetailedReviewForSite("楼兰", text);
  } else if (site.includes("敦煌")) {
    // 敦煌相关作业的详细评价
    return generateDetailedReviewForSite("敦煌", text);
  }
  
  // 通用情况的详细评价
  return {
    is_valid: true,
    grade: "C",
    features: "未明确识别的历史遗迹",
    keywords: "历史，遗迹，古代",
    verdict: "描述较为笼统，建议增加更多具体细节。",
    details: "内容基本符合历史主题，但对具体遗迹特征的描述不够详细，建议增加更多具体细节和历史背景分析。",
    comment_title: "观察细致但稍显沉默的历史见证者",
    visual_description: visual_description,
    scores: {
      materialism: 3,
      spacetime: 3,
      evidence: 3,
      interpretation: 2,
      patriotism: 2
    },
    detailed_review: {
      summary: "你的作业展示了对历史遗迹的基本观察能力，但缺乏对遗迹背后历史意义的深入思考。希望你能更加深入地探索历史的细节，发现更多有趣的历史故事。",
      strengths: "✅ 能够识别基本的历史遗迹特征\n✅ 表现出对历史的兴趣\n✅ 文字表达较为清晰",
      weaknesses: "⚠️ 缺乏对历史背景的深入分析\n⚠️ 没有提及关键的历史人物或事件\n⚠️ 历史解释深度不足",
      advice: "建议你在下次作业中，尝试查找与所选遗迹相关的具体历史人物、事件或文化背景，将你的观察与这些历史细节结合起来，这样你的作业会更加生动有趣，也更有历史价值。"
    }
  };
};

// 辅助函数：计算文本深度分数
function calculateDepthScore(text: string, keyConcepts: string[]): number {
  let score = 0;
  
  // 基础长度分
  if (text.length >= 50) score += 1;
  if (text.length >= 100) score += 1;
  
  // 关键词覆盖度
  const conceptMatches = keyConcepts.filter(concept => text.includes(concept));
  score += Math.min(2, conceptMatches.length);
  
  // 语义丰富度 - 检查是否有分析性描述
  if (/\w+[的地得]\w+[是为]/.test(text)) score += 1; // 简单判断是否有分析性描述
  
  // 历史时间准确性 - 检查是否包含合理的历史时期描述
  if (/汉代|唐代|古代|丝路时期|西域/.test(text)) score += 1;
  
  return Math.min(5, score);
}

// 为特定遗址生成详细评价的辅助函数
function generateDetailedReviewForSite(site: string, text: string) {
  const depthScore = calculateDepthScore(text, []);
  
  // 根据遗址类型生成特定的详细评价
  const siteSpecificInfo: Record<string, any> = {
    "龟兹": {
      keyFigures: ["鸠摩罗什", "玄奘"],
      keyConcepts: ["苏巴什佛寺", "佛教文化", "丝绸之路", "安西都护府"],
      recommendedResources: "纪录片《河西走廊》或《新丝绸之路》中关于龟兹的片段",
      missingKeywords: []
    },
    "楼兰": {
      keyFigures: ["楼兰美女", "汉代戍边将士"],
      keyConcepts: ["罗布泊", "雅丹地貌", "丝路咽喉", "环境变迁"],
      recommendedResources: "搜索关键词'楼兰美女'或'汉代驿站'",
      missingKeywords: []
    },
    "敦煌": {
      keyFigures: ["张骞", "班超"],
      keyConcepts: ["汉长城", "烽燧", "层层夹筑", "边防系统"],
      recommendedResources: "阅读《汉书·西域传》中关于敦煌的记载",
      missingKeywords: []
    }
  };
  
  const info = siteSpecificInfo[site] || siteSpecificInfo["龟兹"];
  
  // 分析缺失的关键词
  info.missingKeywords = info.keyConcepts.filter((concept: string) => !text.includes(concept));
  
  // 生成针对性的详细评价
  const review = {
    is_valid: true,
    grade: depthScore >= 4 ? "A" : depthScore >= 2 ? "B" : "C",
    features: depthScore >= 4 ? "清晰的历史遗迹特征，细节丰富" : "基本的历史遗迹特征",
    keywords: depthScore >= 4 ? info.keyConcepts.slice(0, 3).join(", ") : "历史遗迹，古代建筑",
    verdict: depthScore >= 4 ? "深入展现了历史遗址的文化价值！" : "基本符合历史主题，但可进一步深入。",
    details: depthScore >= 4 ? "图片与文字高度匹配，对遗址的历史背景和文化意义有深入理解。" : "内容基本符合历史主题，但对遗址的特色和历史意义描述可以更加深入。",
    comment_title: depthScore >= 4 ? "🏆 历史探索小能手" : depthScore >= 2 ? "🔍 认真观察的历史记录者" : "👀 初入历史殿堂的探索者",
    visual_description: "一张历史遗址的照片，展示了古代建筑遗迹",
    scores: {
      materialism: Math.max(2, Math.min(5, depthScore + 1)),
      spacetime: Math.max(2, Math.min(5, depthScore)),
      evidence: Math.max(3, Math.min(5, depthScore + 1)),
      interpretation: Math.max(2, Math.min(5, depthScore)),
      patriotism: Math.max(2, Math.min(5, depthScore))
    },
    detailed_review: {
      summary: depthScore >= 4 
        ? `你对${site}的历史背景和文化意义有深入的理解，作业展现了优秀的历史分析能力。继续保持这种探索精神！` 
        : info.missingKeywords.length > 0
          ? `你对${site}的观察较为准确，但忽略了一些关键的历史信息。这些信息对于理解${site}的历史地位至关重要。`
          : `你对${site}有基本的认识，但可以进一步深入探索其历史背景和文化意义。`,
      
      strengths: depthScore >= 4 
        ? `✅ **史料实证**：准确提到了${info.keyConcepts.slice(0, 2).join("和")}，展现了扎实的历史知识基础。\n✅ **历史解释**：能够将${site}置于丝绸之路的大背景下进行分析，体现了宏观历史视野。\n✅ **文字表达**：描述详细，逻辑清晰，展现了良好的表达能力。`
        : `✅ **基本观察**：能够识别${site}的基本特征，说明进行了认真观察。\n✅ **历史兴趣**：表现出对历史的兴趣和探索欲望。\n✅ **态度认真**：作业态度认真，完成了基本的探究任务。`,
      
      weaknesses: info.missingKeywords.length > 0
        ? `⚠️ **核心概念缺失**：你的作业中缺少了${info.keyConcepts.filter((c: string) => !text.includes(c)).join("、")}等关键概念。这些概念对于理解${site}的历史地位和文化意义至关重要。\n⚠️ **历史人物缺席**：没有提及与${site}相关的重要历史人物，如${info.keyFigures[0]}。\n⚠️ **分析深度不足**：对${site}的历史意义和文化价值分析不够深入，停留在表面观察。`
        : `⚠️ **细节不足**：虽然整体符合历史主题，但对${site}的具体特征描述不够详细。\n⚠️ **分析深度**：对${site}的历史意义和文化价值分析可以更加深入。\n⚠️ **拓展不足**：没有将${site}与更广阔的历史背景或其他历史事件联系起来。`,
      
      advice: info.missingKeywords.length > 0
        ? `建议你深入了解${info.missingKeywords.join("、")}等概念，这些是理解${site}历史的关键。你可以${info.recommendedResources}，这些资料会帮助你更全面地认识${site}的历史地位和文化价值。`
        : `建议你进一步探索${site}的具体历史细节，如${info.keyFigures[0]}与${site}的关系，或者${info.keyConcepts[0]}的具体特征。尝试将你的观察与这些历史细节结合起来，你的作业会更加生动有趣，也更有历史价值。`
    }
  };
  
  return review;
}