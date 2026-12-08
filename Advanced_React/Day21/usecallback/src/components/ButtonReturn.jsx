import React from "react";

const ButtonReturn = ({ count,newdatas }) => {

    //console.log(newdatas);
    

    return (
        <>
            <h1>{count}</h1>

            <button onClick={newdatas}>
                Increment
            </button>
        </>
    );
};

export default React.memo(ButtonReturn);