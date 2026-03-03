export const actionTypes = {
    IS_LOGIN:'IS_LOGIN',
    ASYNC_LOGIN:'ASYNC_LOGIN',
    ASYNC_LOGINOUT:'ASYNC_LOGINOUT'
}
//action创建函数
export function setLogin(bl){
    return {
        type:actionTypes.IS_LOGIN,
        payload:bl
    }
}

export function setAsyncLogin(bl){
    return {
        type:actionTypes.ASYNC_LOGIN,
        payload:bl
    }
}