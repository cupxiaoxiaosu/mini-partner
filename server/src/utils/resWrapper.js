/**
 * 响应包装器
 * 自动捕获异步路由处理函数中的错误，避免在每个路由中写 try-catch
 * 自动将返回值包装成统一的响应格式：{ success: true, data: result }
 * 
 * @param {Function} fn - 异步路由处理函数 (req, res, next) => Promise
 * @returns {Function} 包装后的路由处理函数
 * 
 * @example
 * // 使用方式1：返回数据（推荐）
 * router.get('/', resWrapper(async (req, res) => {
 *   const users = await User.findAll();
 *   return users; // resWrapper 会自动包装成 { success: true, data: users }
 * }));
 * 
 * @example
 * // 使用方式2：POST 请求自动返回 201 状态码
 * router.post('/', resWrapper(async (req, res) => {
 *   const user = await User.create(req.body);
 *   return user; // resWrapper 会自动使用 201 状态码（POST 请求）
 * }));
 * 
 * @example
 * // 使用方式3：返回对象（包含 message 等额外信息）
 * router.put('/:id', resWrapper(async (req, res) => {
 *   await user.update(req.body);
 *   return { ...user.toJSON(), message: 'Updated successfully' };
 * }));
 */
function resWrapper(fn) {
  return async (req, res, next) => {
    try {
      const result = await fn(req, res, next);
      
      // 如果响应已经发送（函数内部已经调用了 res.json()），则不再包装
      if (res.headersSent) {
        return;
      }
      
      // 如果函数返回了数据，自动包装成统一格式
      // 如果返回 undefined，则不包装（表示函数已经处理了响应）
      if (result !== undefined) {
        // 支持自定义状态码：如果返回对象包含 statusCode 字段，使用该状态码
        // 否则，POST 请求自动使用 201，其他请求使用 200
        let statusCode = 200;
        let responseData = result;
        
        if (result && typeof result === 'object' && result !== null && 'statusCode' in result) {
          statusCode = result.statusCode;
          // 移除 statusCode 字段，保留其他所有字段作为响应数据
          const { statusCode: _, ...rest } = result;
          responseData = rest;
        } else if (req.method === 'POST') {
          // POST 请求自动使用 201 状态码
          statusCode = 201;
        }
        
        res.status(statusCode).json({
          success: true,
          data: responseData
        });
      }
    } catch (e) {
      // 如果响应已经发送，不再处理错误
      if (res.headersSent) {
        return;
      }
      next(e);
    }
  };
}

module.exports = resWrapper;

