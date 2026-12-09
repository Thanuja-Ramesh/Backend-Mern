// import { useState } from "react"


// const Crud = () => {
//     const [obj,setObj]=useState({name:"React",age:24})

//     const handleUpdate=()=>{
//         setObj({...obj,name:"Node",age:25,sub:"Mern"})
         
//     }
//   return (
//     <>
//     <div>
//         <p>{obj.name}</p>
//         <p>{obj.age}</p>
//         <p>{obj.sub}</p>
//     </div>
//     <button onClick={handleUpdate}>Add</button>
//     </>
//   )
// }

// export default Crud




import { useState, useEffect } from "react";


const Crud = () => {

  // Student State
  const [students, setStudents] = useState([]);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
    course: ""
  });

  // Edit ID
  const [editId, setEditId] = useState(null);


  // GET DATA FROM LOCAL STORAGE
  useEffect(() => {

    const savedData = JSON.parse(
      localStorage.getItem("students")
    ) || [];

    setStudents(savedData);

  }, []);


  // STORE DATA IN LOCAL STORAGE
  useEffect(() => {

    localStorage.setItem(
      "students",
      JSON.stringify(students)
    );

  }, [students]);


  // HANDLE INPUT CHANGE
  const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });

  };


  // ADD AND UPDATE STUDENT
  const handleSubmit = (e) => {

    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.age ||
      !formData.course.trim()
    ) {
      alert("Please fill all fields");
      return;
    }

    if (Number(formData.age) <= 0) {
      alert("Enter a valid age");
      return;
    }

    if (editId !== null) {

      // UPDATE
      const updatedData = students.map((student) =>
        student.id === editId
          ? { ...student, ...formData }
          : student
      );

      setStudents(updatedData);

      setEditId(null);

    } else {

      // CREATE
      const newStudent = {
        id: Date.now(),
        ...formData
      };

      setStudents([...students, newStudent]);

    }

    // RESET FORM
    setFormData({
      name: "",
      email: "",
      age: "",
      course: ""
    });

  };


  // EDIT STUDENT
  const handleEdit = (student) => {

    setFormData({
      name: student.name,
      email: student.email,
      age: student.age,
      course: student.course
    });

    setEditId(student.id);

  };


  // DELETE STUDENT
  const handleDelete = (id) => {

    const filteredData = students.filter(
      (student) => student.id !== id
    );

    setStudents(filteredData);

  };


  return (

    <div className="container">

      <h1>Student Management System</h1>


      {/* STUDENT FORM */}

      <form onSubmit={handleSubmit}>

        <input
          type="text"
          name="name"
          placeholder="Student Name"
          value={formData.name}
          onChange={handleChange}
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
        />

        <input
          type="number"
          name="age"
          placeholder="Age"
          value={formData.age}
          onChange={handleChange}
        />

        <input
          type="text"
          name="course"
          placeholder="Course"
          value={formData.course}
          onChange={handleChange}
        />

        <button type="submit">

          {editId !== null ? "Update Student" : "Add Student"}

        </button>

      </form>


      {/* STUDENT TABLE */}

      <h2>Student Details</h2>

      <table border="1">

        <thead>

          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Age</th>
            <th>Course</th>
            <th>Action</th>
          </tr>

        </thead>


        <tbody>

          {students.map((student, index) => (

            <tr key={student.id}>

              <td>{index + 1}</td>

              <td>{student.name}</td>

              <td>{student.email}</td>

              <td>{student.age}</td>

              <td>{student.course}</td>

              <td>

                <button onClick={() => handleEdit(student)}>
                  Edit
                </button>

                <button onClick={() => handleDelete(student.id)}>
                  Delete
                </button>

              </td>

            </tr>

          ))}

          {students.length === 0 && (

            <tr>
              <td colSpan="6">No Students Found</td>
            </tr>

          )}

        </tbody>

      </table>

    </div>

  );

};

export default Crud;


