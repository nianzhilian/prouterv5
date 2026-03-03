import React, { useState } from "react";
import { connect } from "../../dva";

function Counter(props) {
  const [count, setcount] = useState(props.number);
  const [state, setstate] = useState(null);
  if (state != props.number) {
    setstate(props.number);
  }
  return (
    <div>
      <button onClick={props.onAsyncDincress}>异步减</button>
      <button onClick={props.onDincress}>减</button>
      {props.number}--------{state}
      <button onClick={props.onIncress}>加</button>
      <button onClick={props.onAsyncIncress}>异步加</button>
      <div>
        <input
          value={count}
          onChange={(e) => {
            setcount(+e.target.value);
          }}
        />
        <button onClick={props.onAdd.bind(null, count)}>添加</button>
      </div>
      {props.isLoad ? (
        <div
          style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            width:'100%',
            height:'100%',
            lineHeight:'100vh',
            textAlign:'center',
            fontSize:'20px',
            color:'#fff',
            transform: "translate(-50%,-50%)",
            background: "rgba(0,0,0,.5)",
          }}
        >
          加载中
        </div>
      ) : null}
    </div>
  );
}

let mapStateToProps = (state) => {
  return {
    number: state.counter,
    isLoad: state.loading.models.counter,
  };
};

let mapDispatchToProps = (dispatch) => {
  return {
    onDincress: function () {
      dispatch({
        type: "counter/dincress",
      });
    },
    onIncress: function () {
      dispatch({
        type: "counter/incress",
      });
    },
    onAsyncIncress: function () {
      dispatch({
        type: "counter/asyncIncress",
      });
    },
    onAsyncDincress: function () {
      dispatch({
        type: "counter/asyncDincress",
      });
    },
    onAdd: function (n) {
      dispatch({
        type: "counter/add",
        payload: n,
      });
    },
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(Counter);
