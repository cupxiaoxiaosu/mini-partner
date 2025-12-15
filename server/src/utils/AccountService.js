const fs = require('fs');
const path = require('path');

/**
 * 账户服务工具类
 * 提供账户的增删改查功能
 */
class AccountService {
  /**
   * 获取 db.json 文件路径
   */
  static getDbPath() {
    return path.join(__dirname, '../../db.json');
  }

  /**
   * 加载 db.json 文件
   */
  static loadDbJson() {
    const dbPath = this.getDbPath();
    const dbContent = fs.readFileSync(dbPath, 'utf-8');
    return JSON.parse(dbContent);
  }

  /**
   * 保存 db.json 文件
   */
  static saveDbJson(db) {
    const dbPath = this.getDbPath();
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf-8');
  }

  /**
   * 获取账户
   * @param {string} authType - 账户类型 ('keycloak' 或 'vidaaaccout')
   * @param {string} username - 用户名
   * @returns {Object|null} 账户对象，如果不存在返回 null
   */
  static getAccount(authType, username) {
    const db = this.loadDbJson();
    const accountList = db[authType];
    
    if (!accountList) {
      return null;
    }
    
    return accountList.find(account => account.username === username) || null;
  }

  /**
   * 添加账户
   * @param {string} authType - 账户类型 ('keycloak' 或 'vidaaaccout')
   * @param {Object} accountData - 账户数据
   * @param {string} accountData.username - 用户名（必填）
   * @param {string} accountData.password - 密码（必填）
   * @param {string} accountData.email - 邮箱（可选）
   * @param {string} accountData.full_name - 全名（可选）
   * @param {Array} accountData.roles - 角色数组（可选）
   * @returns {Object} 新创建的账户对象
   */
  static addAccount(authType, accountData) {
    const db = this.loadDbJson();
    const accountList = db[authType];
    
    if (!accountList) {
      throw new Error(`Invalid auth type: ${authType}`);
    }

    // 先判断用户是否存在，如果存在则抛出错误
    const existingAccount = accountList.find(account => account.username === accountData.username);
    if (existingAccount) {
      throw new Error(`Account with username "${accountData.username}" already exists`);
    }
    
    // 用户不存在，继续添加

    // 生成新的 ID
    const maxId = accountList.length > 0 
      ? Math.max(...accountList.map(account => account.id))
      : 0;
    const newId = maxId + 1;

    // 创建新账户
    const newAccount = {
      id: newId,
      username: accountData.username,
      password: accountData.password,
      email: accountData.email || '',
      full_name: accountData.full_name || '',
      roles: accountData.roles || []
    };

    // 添加到列表
    accountList.push(newAccount);
    
    // 保存到文件
    this.saveDbJson(db);

    return newAccount;
  }

  /**
   * 更新账户
   * @param {string} authType - 账户类型 ('keycloak' 或 'vidaaaccout')
   * @param {string} username - 用户名
   * @param {Object} accountData - 要更新的账户数据
   * @param {string} accountData.password - 密码（可选）
   * @param {string} accountData.email - 邮箱（可选）
   * @param {string} accountData.full_name - 全名（可选）
   * @param {Array} accountData.roles - 角色数组（可选）
   * @returns {Object} 更新后的账户对象
   */
  static updateAccount(authType, username, accountData) {
    const db = this.loadDbJson();
    const accountList = db[authType];
    
    if (!accountList) {
      throw new Error(`Invalid auth type: ${authType}`);
    }

    // 查找账户
    const accountIndex = accountList.findIndex(account => account.username === username);
    if (accountIndex === -1) {
      throw new Error(`Account with username "${username}" not found`);
    }

    // 更新账户数据（保留原有数据，只更新提供的字段）
    const existingAccount = accountList[accountIndex];
    const updatedAccount = {
      ...existingAccount,
      ...(accountData.password !== undefined && { password: accountData.password }),
      ...(accountData.email !== undefined && { email: accountData.email }),
      ...(accountData.full_name !== undefined && { full_name: accountData.full_name }),
      ...(accountData.roles !== undefined && { roles: accountData.roles })
    };

    // 更新列表中的账户
    accountList[accountIndex] = updatedAccount;
    
    // 保存到文件
    this.saveDbJson(db);

    return updatedAccount;
  }

  /**
   * 根据ID获取账户
   * @param {string} authType - 账户类型 ('keycloak' 或 'vidaaaccout')
   * @param {number} id - 账户ID
   * @returns {Object|null} 账户对象，如果不存在返回 null
   */
  static getAccountById(authType, id) {
    const db = this.loadDbJson();
    const accountList = db[authType];
    
    if (!accountList) {
      return null;
    }
    
    return accountList.find(account => account.id === id) || null;
  }

  /**
   * 获取所有账户
   * @param {string} authType - 账户类型 ('keycloak' 或 'vidaaaccout')
   * @returns {Array} 账户列表
   */
  static getAllAccounts(authType) {
    const db = this.loadDbJson();
    const accountList = db[authType];
    
    if (!accountList) {
      return [];
    }
    
    return accountList;
  }

  /**
   * 删除账户
   * @param {string} authType - 账户类型 ('keycloak' 或 'vidaaaccout')
   * @param {string} username - 用户名
   * @returns {boolean} 是否删除成功
   */
  static deleteAccount(authType, username) {
    const db = this.loadDbJson();
    const accountList = db[authType];
    
    if (!accountList) {
      throw new Error(`Invalid auth type: ${authType}`);
    }

    const accountIndex = accountList.findIndex(account => account.username === username);
    if (accountIndex === -1) {
      throw new Error(`Account with username "${username}" not found`);
    }

    accountList.splice(accountIndex, 1);
    this.saveDbJson(db);

    return true;
  }

  /**
   * 添加角色到账户
   * @param {string} authType - 账户类型 ('keycloak' 或 'vidaaaccout')
   * @param {string} username - 用户名
   * @param {string} role - 角色名称
   * @returns {Object} 更新后的账户对象
   */
  static addRoleToAccount(authType, username, role) {
    const account = this.getAccount(authType, username);
    if (!account) {
      throw new Error(`Account with username "${username}" not found`);
    }

    if (!account.roles) {
      account.roles = [];
    }

    if (!account.roles.includes(role)) {
      account.roles.push(role);
      this.updateAccount(authType, username, { roles: account.roles });
    }

    return account;
  }

  /**
   * 从账户移除角色
   * @param {string} authType - 账户类型 ('keycloak' 或 'vidaaaccout')
   * @param {string} username - 用户名
   * @param {string} role - 角色名称
   * @returns {Object} 更新后的账户对象
   */
  static removeRoleFromAccount(authType, username, role) {
    const account = this.getAccount(authType, username);
    if (!account) {
      throw new Error(`Account with username "${username}" not found`);
    }

    if (account.roles && account.roles.includes(role)) {
      account.roles = account.roles.filter(r => r !== role);
      this.updateAccount(authType, username, { roles: account.roles });
    }

    return account;
  }
}

module.exports = AccountService;

