


import { useState, useEffect, useRef } from "react"

const StudentDetails   = () => {

  // Store student details
  const [students, setStudents] = useState(() => {
    return JSON.parse(localStorage.getItem("students")) || []
  })

  // Store editing student ID
  const [editId, setEditId] = useState(null)

  // Create refs for inputs
  const nameRef = useRef(null)
  const emailRef = useRef(null)
  const ageRef = useRef(null)
  const courseRef = useRef(null)

  // Save data in Local Storage
  useEffect(() => {
    localStorage.setItem("students", JSON.stringify(students))
  }, [students])

  // Clear inputs
  const clearInputs = () => {
    nameRef.current.value = ""
    emailRef.current.value = ""
    ageRef.current.value = ""
    courseRef.current.value = ""

    nameRef.current.focus()
  }

  // Add student
  const handleAdd = () => {

    const student = {
      id: Date.now(),
      name: nameRef.current.value,
      email: emailRef.current.value,
      age: ageRef.current.value,
      course: courseRef.current.value
    }

    if (!student.name || !student.email || !student.age || !student.course) {
      alert("Please fill all fields")
      return
    }

    setStudents((prev) => [...prev, student])

    clearInputs()
  }

  // Edit student
  const handleEdit = (student) => {

    nameRef.current.value = student.name
    emailRef.current.value = student.email
    ageRef.current.value = student.age
    courseRef.current.value = student.course

    setEditId(student.id)
  }

  // Update student
  const handleUpdate = () => {

    const updatedStudent = {
      id: editId,
      name: nameRef.current.value,
      email: emailRef.current.value,
      age: ageRef.current.value,
      course: courseRef.current.value
    }

    if (!updatedStudent.name || !updatedStudent.email || !updatedStudent.age || !updatedStudent.course) {
      alert("Please fill all fields")
      return
    }

    setStudents((prev) =>
      prev.map((student) =>
        student.id === editId ? updatedStudent : student
      )
    )

    setEditId(null)
    clearInputs()
  }

  // Delete student
  const handleDelete = (id) => {
    setStudents((prev) =>
      prev.filter((student) => student.id !== id)
    )
  }

  return (
    <div style={{ padding: "20px" }}>

      <h1>Student Management System</h1>

      <h3>Total Students: {students.length}</h3>

      <input ref={nameRef} type="text" placeholder="Enter Name" />
      <br /><br />

      <input ref={emailRef} type="email" placeholder="Enter Email" />
      <br /><br />

      <input ref={ageRef} type="number" placeholder="Enter Age" />
      <br /><br />

      <input ref={courseRef} type="text" placeholder="Enter Course" />
      <br /><br />

      {editId === null ? (
        <button onClick={handleAdd}>Add Student</button>
      ) : (
        <button onClick={handleUpdate}>Update Student</button>
      )}

      <hr />

      <h2>Student Details</h2>

      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Age</th>
            <th>Course</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {students.map((student) => (
            <tr key={student.id}>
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
        </tbody>
      </table>

    </div>
  )
}

export default StudentDetails

