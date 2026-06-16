/**
 * 数据导入云函数 — 一次性执行
 *
 * 使用方法：
 *   1. 在 HBuilderX 中右键此云函数 → 上传部署
 *   2. 在 uniCloud 控制台 → 云函数 → data-import → 运行
 *   3. 确认数据导入成功后，可删除此云函数
 *
 * 导入顺序遵循外键依赖：
 *   users → merchants → dish_categories → dishes → banners
 *   → families → family_members → addresses → invite_codes → reviews → notifications
 */

'use strict'

const db = uniCloud.database()

// 导入配置：{ 集合名, 数据文件, 是否先清空 }
const IMPORT_TASKS = [
  { collection: 'users',           file: 'users.json' },
  { collection: 'merchants',       file: 'merchants.json' },
  { collection: 'dish_categories', file: 'dish_categories.json' },
  { collection: 'dishes',          files: ['dishes.json', 'dishes_2.json'] },
  { collection: 'banners',         file: 'banners.json' },
  { collection: 'families',        file: 'families.json' },
  { collection: 'family_members',  file: 'family_members.json' },
  { collection: 'addresses',       file: 'addresses.json' },
  { collection: 'invite_codes',    file: 'invite_codes.json' },
  { collection: 'reviews',         file: 'reviews.json' },
  { collection: 'notifications',   file: 'notifications.json' },
]

/**
 * 加载数据文件
 */
function loadData(fileName) {
  try {
    return require('./' + fileName)
  } catch (e) {
    return null
  }
}

/**
 * 逐条插入数据（避免一次性插入过多触发限制）
 */
async function batchInsert(collection, items, logPrefix) {
  let success = 0
  let fail = 0

  for (let i = 0; i < items.length; i++) {
    try {
      const item = items[i]
      const id = item._id
      // 使用 doc(id).set() 实现 upsert：存在则覆盖，不存在则新增
      // 注意：set() 不能包含 _id 字段
      if (id) {
        const { _id, ...itemWithoutId } = item
        await db.collection(collection).doc(String(id)).set(itemWithoutId)
      } else {
        await db.collection(collection).add(item)
      }
      success++
    } catch (e) {
      fail++
      console.error(`  [FAIL] ${logPrefix}[${i}] ${items[i]._id}: ${e.message}`)
    }
  }

  return { success, fail }
}

exports.main = async (event, context) => {
  const results = []
  let totalSuccess = 0
  let totalFail = 0

  console.log('═══════════════════════════════════════')
  console.log('  家庭菜单 - 种子数据导入开始')
  console.log('═══════════════════════════════════════\n')

  for (const task of IMPORT_TASKS) {
    // 支持单文件或多文件合并导入
    const fileNames = task.files || [task.file]
    let allItems = []

    for (const fileName of fileNames) {
      const items = loadData(fileName)
      if (items && Array.isArray(items)) {
        allItems = allItems.concat(items)
      } else {
        console.log(`  [WARN] ${task.collection}: 文件 ${fileName} 不存在或格式错误`)
      }
    }

    if (allItems.length === 0) {
      console.log(`  [SKIP] ${task.collection}: 无数据`)
      results.push({ collection: task.collection, success: 0, fail: 0, total: 0, skipped: true })
      continue
    }

    console.log(`  [IMPORT] ${task.collection}: ${allItems.length} 条数据...`)
    const { success, fail } = await batchInsert(task.collection, allItems, task.collection)
    totalSuccess += success
    totalFail += fail
    results.push({ collection: task.collection, success, fail, total: allItems.length })

    console.log(`    → 成功 ${success}, 失败 ${fail}`)
  }

  console.log('\n═══════════════════════════════════════')
  console.log(`  导入完成: 成功 ${totalSuccess}, 失败 ${totalFail}`)
  console.log('═══════════════════════════════════════')

  return {
    code: 0,
    message: `导入完成：成功 ${totalSuccess} 条，失败 ${totalFail} 条`,
    data: { results, totalSuccess, totalFail }
  }
}
