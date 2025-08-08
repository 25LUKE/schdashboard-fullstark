"use client"

import Image from "next/image";
import { Dispatch, SetStateAction, useActionState, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { deleteClass, deleteSubject } from "@/lib/serverActions";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { FromContainerProps } from "./FormContainer";

// DELETE ACTION MAP
const deleteActiontMap = {
  subject: deleteSubject,
  class: deleteClass,
  teacher: deleteSubject,
  student: deleteSubject,
  parent: deleteSubject,
  lesson: deleteSubject,
  exam: deleteSubject,
  assignment: deleteSubject,
  result: deleteSubject,
  attendance: deleteSubject,
  event: deleteSubject,
  announcement: deleteSubject,
};

// USE LAZY LOADING

const TeacherForm = dynamic(() => import("./forms/TeacherForm"), {
    loading: () => <h1>Loading...</h1>,
  });
  const StudentForm = dynamic(() => import("./forms/StudentForm"), {
    loading: () => <h1>Loading...</h1>,
  });
  const SubjectForm = dynamic(() => import("./forms/SubjectForm"), {
    loading: () => <h1>Loading...</h1>,
  });
  const ClassForm = dynamic(() => import("./forms/ClassForm"), {
    loading: () => <h1>Loading...</h1>,
  });

  const forms: {
    [key: string]: (
      setOpen: Dispatch<SetStateAction<boolean>>, 
      type: "create" | "update", 
      data?: any, 
      relatedData?: any
    ) => JSX.Element;
  } = {
    subject: ( setOpen, type, data, relatedData) => 
      <SubjectForm
        type={type} 
        data={data} 
        setOpen={setOpen} 
        relatedData={relatedData}
      />,
    class: ( setOpen, type, data, relatedData) => 
      <ClassForm
        type={type} 
        data={data} 
        setOpen={setOpen} 
        relatedData={relatedData}
      />,
    // teacher: ( type, data, setOpen, ) => 
    //   <TeacherForm 
    //     type={type} 
    //     data={data} 
    //     setOpen={setOpen} 
    //     relatedData={relatedData}
    //   />,
    // student: ( type, data, setOpen , ) => 
    //   <StudentForm 
    //     type={type}  
    //     data={data} 
    //     setOpen={setOpen} 
    //     relatedData={relatedData}
    //   />,
  };

const FormModal = ({
    table,
    type,
    data,
    id,
    relatedData
  }: FromContainerProps & {relatedData?: any}) => {
    const size = type === "create" ?  "w-8 h-8" : "w-7 h-7";
    const bgColor =
     type === "create" 
        ? "bg-yellow"
        : type === "update"
        ? "bg-sky"
        : "bg-purples";

        const [open, setOpen] = useState(false);

        const Form = () => {
          const [state, formAction] = useActionState(deleteActiontMap[table], {
            success: false, 
            error: false,
          });

          const router = useRouter(); //to privent using revalidatePath("/list/subjects") due to an update.

          useEffect(() => {
            if(state.success) {
              toast(`${table} has been Deleted!`);
              setOpen(false);
              router.refresh();
            }
          }, [state, router, setOpen]);

          return (
              type === "delete" && id ? (
                  <form action={formAction} className="p-4 flex flex-col gap-4">
                    <input type="text | number" name="id" value={id} hidden/>
                    <span className="text-center first-letter:font-medium">All data will be lost. Are you sure you want to delete this {table}?</span>
                    <button className="bg-red-700 text-white py-2 px-4 rounded-md border-none w-max self-center">Delete</button>
                  </form>
              ) : type === "create" || type === "update" ? (
                  forms[table](setOpen, type, data, relatedData)
              ) : (
                  "Form not found!"
              )
          )
        }
  return (
    <>
      <button
        title=""
        aria-label="button"
        className={`${size} flex items-center justify-center rounded-full 
        ${bgColor}`}
        onClick={() =>setOpen(true)}
      >
        <Image src={`/${type}.png`} alt="" width={16} height={16}/>
      </button>
      {open && (
        <div className="w-screen h-screen absolute left-0 top-0  bg-black bg-opacity-50 z-50 flex items-center justify-center">
            <div className="bg-white p-4 rounded-md relative w-[90%] md:w-[70%] lg:w-[60%] xl:w-[60%] 2xl:w-[40%]">
                <Form />
                <div className="absolute top-4 right-4 cursor-pointer" onClick={() => setOpen(false)}>
                    <Image src="/close.png" alt="" width={14} height={14}/>
                </div>
            </div>
        </div>
      )}

    </>
  )
}

export default FormModal;