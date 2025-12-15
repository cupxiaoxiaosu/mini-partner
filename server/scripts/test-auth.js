const axios = require('axios');
const fs = require('fs');
const path = require('path');

// 配置
const BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';
const API_BASE = `${BASE_URL}/api/auth`;

// 读取 db.json
function loadDbJson() {
  const dbPath = path.join(__dirname, '../db.json');
  const dbContent = fs.readFileSync(dbPath, 'utf-8');
  return JSON.parse(dbContent);
}

// 颜色输出
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSuccess(message) {
  log(`✓ ${message}`, 'green');
}

function logError(message) {
  log(`✗ ${message}`, 'red');
}

function logInfo(message) {
  log(`ℹ ${message}`, 'cyan');
}

function logTest(title) {
  log(`\n${'='.repeat(60)}`, 'bright');
  log(`测试: ${title}`, 'bright');
  log('='.repeat(60), 'bright');
}

// 测试函数
async function testKeycloakLogin() {
  logTest('Keycloak 登录测试');

  // 从 db.json 读取测试数据
  const db = loadDbJson();
  const keycloakUsers = db.keycloak || [];

  // 构建测试用例
  const testCases = [];

  // 为每个用户添加成功登录测试
  keycloakUsers.forEach(user => {
    testCases.push({
      name: `${user.username} 登录成功`,
      username: user.username,
      password: user.password,
      expectedSuccess: true,
    });
  });

  // 添加错误场景测试
  if (keycloakUsers.length > 0) {
    const firstUser = keycloakUsers[0];
    // testCases.push(
    //   {
    //     name: '错误的用户名',
    //     username: 'wrong_user_not_exist',
    //     password: firstUser.password,
    //     expectedSuccess: false,
    //   },
    //   {
    //     name: '错误的密码',
    //     username: firstUser.username,
    //     password: 'wrong_password',
    //     expectedSuccess: false,
    //   },
    //   {
    //     name: '缺少用户名',
    //     username: '',
    //     password: firstUser.password,
    //     expectedSuccess: false,
    //   },
    //   {
    //     name: '缺少密码',
    //     username: firstUser.username,
    //     password: '',
    //     expectedSuccess: false,
    //   }
    // );
  }

  for (const testCase of testCases) {
    try {
      logInfo(`测试: ${testCase.name}`);
      const response = await axios.post(`${API_BASE}/keycloak/login`, {
        username: testCase.username,
        password: testCase.password,
      });

      if (testCase.expectedSuccess) {
        if (response.data.success && response.data.data.accessToken) {
          logSuccess(`${testCase.name} - 通过`);
          logInfo(`  Token: ${response.data.data.accessToken.substring(0, 50)}...`);
          logInfo(`  用户: ${response.data.data.user.username}`);
          logInfo(`  角色: ${response.data.data.roles.join(', ')}`);
        } else {
          logError(`${testCase.name} - 失败: 响应格式不正确`);
        }
      } else {
        logError(`${testCase.name} - 失败: 应该返回错误但成功了`);
      }
    } catch (error) {
      if (testCase.expectedSuccess) {
        const errorMsg = error.response?.data?.error?.message || 
                        error.response?.data?.message || 
                        error.message || 
                        JSON.stringify(error.response?.data || error);
        logError(`${testCase.name} - 失败: ${errorMsg}`);
        if (error.response) {
          logInfo(`  状态码: ${error.response.status}`);
          logInfo(`  响应数据: ${JSON.stringify(error.response.data)}`);
        }
      } else {
        logSuccess(`${testCase.name} - 通过 (正确返回错误)`);
        if (error.response?.data?.error?.message) {
          logInfo(`  错误信息: ${error.response.data.error.message}`);
        }
      }
    }
  }
}

async function testVidaaaccoutLogin() {
  logTest('vidaaaccout 登录测试');

  // 从 db.json 读取测试数据
  const db = loadDbJson();
  const vidaaaccoutUsers = db.vidaaaccout || [];

  // 构建测试用例
  const testCases = [];

  // 为每个用户添加成功登录测试
  vidaaaccoutUsers.forEach(user => {
    testCases.push({
      name: `${user.username} 登录成功`,
      username: user.username,
      password: user.password,
      expectedSuccess: true,
    });
  });

  // 添加错误场景测试
  if (vidaaaccoutUsers.length > 0) {
    const firstUser = vidaaaccoutUsers[0];
    testCases.push(
      {
        name: '错误的用户名',
        username: 'wrong_user_not_exist',
        password: firstUser.password,
        expectedSuccess: false,
      },
      {
        name: '错误的密码',
        username: firstUser.username,
        password: 'wrong_password',
        expectedSuccess: false,
      }
    );
  }

  for (const testCase of testCases) {
    try {
      logInfo(`测试: ${testCase.name}`);
      const response = await axios.post(`${API_BASE}/vidaaaccout/login`, {
        username: testCase.username,
        password: testCase.password,
      });

      if (testCase.expectedSuccess) {
        if (response.data.success && response.data.data.accessToken) {
          logSuccess(`${testCase.name} - 通过`);
          logInfo(`  Token: ${response.data.data.accessToken.substring(0, 50)}...`);
          logInfo(`  用户: ${response.data.data.user.username}`);
          logInfo(`  角色: ${response.data.data.roles.join(', ')}`);
        } else {
          logError(`${testCase.name} - 失败: 响应格式不正确`);
        }
      } else {
        logError(`${testCase.name} - 失败: 应该返回错误但成功了`);
      }
    } catch (error) {
      if (testCase.expectedSuccess) {
        const errorMsg = error.response?.data?.error?.message || 
                        error.response?.data?.message || 
                        error.message || 
                        JSON.stringify(error.response?.data || error);
        logError(`${testCase.name} - 失败: ${errorMsg}`);
        if (error.response) {
          logInfo(`  状态码: ${error.response.status}`);
          logInfo(`  响应数据: ${JSON.stringify(error.response.data)}`);
        }
      } else {
        logSuccess(`${testCase.name} - 通过 (正确返回错误)`);
        if (error.response?.data?.error?.message) {
          logInfo(`  错误信息: ${error.response.data.error.message}`);
        }
      }
    }
  }
}

async function testMeEndpoint() {
  logTest('/me 接口测试');

  try {
    // 从 db.json 读取测试数据
    const db = loadDbJson();
    const keycloakUsers = db.keycloak || [];
    
    if (keycloakUsers.length === 0) {
      logError('db.json 中没有 Keycloak 用户，跳过 /me 测试');
      return;
    }

    // 使用第一个用户登录获取 token
    const testUser = keycloakUsers[0];
    logInfo(`获取 Keycloak token (用户: ${testUser.username})...`);
    const loginResponse = await axios.post(`${API_BASE}/keycloak/login`, {
      username: testUser.username,
      password: testUser.password,
    });

    if (!loginResponse.data.success || !loginResponse.data.data.accessToken) {
      logError('无法获取 token，跳过 /me 测试');
      return;
    }

    const token = loginResponse.data.data.accessToken;
    logSuccess('Token 获取成功');

    // 测试 /me 接口
    logInfo('测试 /me 接口...');
    const meResponse = await axios.get(`${API_BASE}/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (meResponse.data.success && meResponse.data.data.user) {
      logSuccess('/me 接口测试 - 通过');
      logInfo(`  用户: ${meResponse.data.data.user.username}`);
      logInfo(`  邮箱: ${meResponse.data.data.user.email}`);
      logInfo(`  角色: ${meResponse.data.data.roles.join(', ')}`);
    } else {
      logError('/me 接口测试 - 失败: 响应格式不正确');
    }

    // 测试无效 token
    logInfo('测试无效 token...');
    try {
      await axios.get(`${API_BASE}/me`, {
        headers: {
          Authorization: 'Bearer invalid_token',
        },
      });
      logError('无效 token 测试 - 失败: 应该返回错误但成功了');
    } catch (error) {
      if (error.response?.status === 401) {
        logSuccess('无效 token 测试 - 通过 (正确返回 401)');
      } else {
        logError(`无效 token 测试 - 失败: ${error.message}`);
      }
    }

    // 测试缺少 token
    logInfo('测试缺少 token...');
    try {
      await axios.get(`${API_BASE}/me`);
      logError('缺少 token 测试 - 失败: 应该返回错误但成功了');
    } catch (error) {
      if (error.response?.status === 401) {
        logSuccess('缺少 token 测试 - 通过 (正确返回 401)');
      } else {
        logError(`缺少 token 测试 - 失败: ${error.message}`);
      }
    }
  } catch (error) {
    const errorMsg = error.response?.data?.error?.message || 
                    error.response?.data?.message || 
                    error.message || 
                    JSON.stringify(error.response?.data || error);
    logError(`/me 接口测试失败: ${errorMsg}`);
    if (error.response) {
      logInfo(`  状态码: ${error.response.status}`);
      logInfo(`  响应数据: ${JSON.stringify(error.response.data)}`);
    }
  }
}

async function testLogout() {
  logTest('/logout 接口测试');

  try {
    // 从 db.json 读取测试数据
    const db = loadDbJson();
    const keycloakUsers = db.keycloak || [];
    
    if (keycloakUsers.length === 0) {
      logError('db.json 中没有 Keycloak 用户，跳过 /logout 测试');
      return;
    }

    // 使用第一个用户登录获取 token
    const testUser = keycloakUsers[0];
    logInfo(`获取 token (用户: ${testUser.username})...`);
    const loginResponse = await axios.post(`${API_BASE}/keycloak/login`, {
      username: testUser.username,
      password: testUser.password,
    });

    if (!loginResponse.data.success || !loginResponse.data.data.accessToken) {
      logError('无法获取 token，跳过 /logout 测试');
      return;
    }

    const token = loginResponse.data.data.accessToken;

    // 测试 /logout 接口
    logInfo('测试 /logout 接口...');
    const logoutResponse = await axios.post(
      `${API_BASE}/logout`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (logoutResponse.data.success) {
      logSuccess('/logout 接口测试 - 通过');
      logInfo(`  消息: ${logoutResponse.data.message}`);
    } else {
      logError('/logout 接口测试 - 失败: 响应格式不正确');
    }
  } catch (error) {
    const errorMsg = error.response?.data?.error?.message || 
                    error.response?.data?.message || 
                    error.message || 
                    JSON.stringify(error.response?.data || error);
    logError(`/logout 接口测试失败: ${errorMsg}`);
    if (error.response) {
      logInfo(`  状态码: ${error.response.status}`);
      logInfo(`  响应数据: ${JSON.stringify(error.response.data)}`);
    }
  }
}

// 主函数
async function runTests() {
  log('\n🚀 开始测试认证接口...\n', 'bright');

  try {
    // 检查服务器是否运行
    logInfo(`检查服务器连接: ${BASE_URL}`);
    await axios.get(`${BASE_URL}/health`);
    logSuccess('服务器连接正常\n');
  } catch (error) {
    logError(`无法连接到服务器 ${BASE_URL}`);
    logError('请确保服务器正在运行: npm run dev');
    process.exit(1);
  }

  // 运行所有测试
  await testKeycloakLogin();
  await testVidaaaccoutLogin();
  await testMeEndpoint();
  await testLogout();

  log('\n' + '='.repeat(60), 'bright');
  log('✅ 所有测试完成！', 'bright');
  log('='.repeat(60) + '\n', 'bright');
}

// 运行测试
runTests().catch((error) => {
  logError(`测试执行失败: ${error.message}`);
  process.exit(1);
});

