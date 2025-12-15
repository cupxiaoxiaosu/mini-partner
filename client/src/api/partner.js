import request from './request'

export function getPartners(params = {}) {
  return request({
    url: '/partners',
    method: 'get',
    params
  })
}

export function getPartner(id) {
  return request({
    url: `/partners/${id}`,
    method: 'get'
  })
}

export function createPartner(data) {
  return request({
    url: '/partners',
    method: 'post',
    data
  })
}

export function updatePartner(id, data) {
  return request({
    url: `/partners/${id}`,
    method: 'put',
    data
  })
}

export function deletePartner(id) {
  return request({
    url: `/partners/${id}`,
    method: 'delete'
  })
}

