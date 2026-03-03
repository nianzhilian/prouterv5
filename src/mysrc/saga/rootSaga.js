import { all,takeEvery,take,delay,put} from "redux-saga/effects";
import { push,replace } from "connected-react-router";
import { setAsyncLogin ,actionTypes,setLogin} from "../redux/login/actions";

//监听异步任务

function* task(action){
    yield delay(2000)
    yield put(setLogin(action.payload))
    yield put(push('/dashboard'))
}

function* loginout(action){
    yield delay(2000)
    yield put(setLogin(action.payload))
    yield put(replace('/dashboard'))
}

function* asncTask(){
    yield takeEvery(actionTypes.ASYNC_LOGIN,task)
    yield takeEvery(actionTypes.ASYNC_LOGINOUT,loginout)
    console.log('该任务永远不会运行完成')
}

function* taskSync(){
    console.log('这里监听执行了，这个action就被saga所拦截了 就不会走 reducer了',arguments)
}

function* syncTask(){
    //监听这个action类型
   let res = yield takeEvery(actionTypes.IS_LOGIN,taskSync);
   console.log('走这里返回的是一个任务对象',)
}

export default function*(){
    yield all([asncTask(),syncTask()]);
    //等到所有的完成才算完成
    console.log('所有完成才算已完成')
}