"use client"

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { classSchema, ClassSchema } from "@/lib/FormValidationSchemas";
import { createClass, updateClass } from "@/lib/serverActions";
import { Dispatch, SetStateAction,  useActionState,  useEffect } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

const ClassForm = ({
     type, 
     data,
     setOpen,
     relatedData,
}: {
     type: "create" | "update";
     data?: any;
     setOpen: Dispatch<SetStateAction<boolean>>
     relatedData?: any;
}) => {
    const {
        register,
        handleSubmit,
        formState: {errors},
    } = useForm<ClassSchema>({
        resolver: zodResolver(classSchema)
    });

     const [state, formAction] = useActionState(
          type==="create" ? createClass : updateClass,
          {
               success:false, 
               error:false
          }
     )

     const onSubmit = handleSubmit((data) => {
         formAction(data)
     });

    const router = useRouter() //to privent using revalidatePath("/list/subjects") due to an update.

    useEffect(() => {
     if(state.success){
          toast(`Subject has been ${type==="create" ? "Created": "Updated"}!` ),
          setOpen(false); // If its successful, close the modal
          router.refresh();
     }
    },[state]);

     const {teachers, grades} = relatedData;

     return (
     <form className='flex flex-col gap-8' onSubmit={onSubmit}>
        <h1 className="text-xl font-semibold">
          {type==="create" ? "create a new Class" : "update a new Class"}
        </h1>
        
        <div className="flex justify-between flex-wrap gap-4">
          <InputField
               label="Class Name"
               name="name"
               defaultValue={data?.name} 
               register={register} 
               error={errors?.name}
          />
          <InputField
               label="Capacity"
               name="capacity"
               defaultValue={data?.capacity} 
               register={register} 
               error={errors?.capacity}
          />
          {data && (
               <InputField 
                    label="id"
                    name="id"
                    defaultValue={data?.id} 
                    register={register} 
                    error={errors.id}
                    hidden
               />
          )}
          <div className="flex flex-col gap-2 w-full md:w-1/4">
               <label className="text-xs text-gray-400">Supervisor</label>
               <select
                    className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full"
                    {...register("supervisorId")} 
                    defaultValue={data?.supervisor}
               >
                    {
                    teachers?.teachers?.map((teacher: { id: number; name: string; surName: string }) => (
                         <option key={teacher.id} value={teacher.id}>
                              {teacher.name + " " + teacher.surName}
                         </option>
                    ))}
               </select>
               {errors.supervisorId?.message && (
                    <p className="text-xs text-red-500">
                         {errors.supervisorId.message.toString()}
                    </p>
               )}
            </div>
          <div className="flex flex-col gap-2 w-full md:w-1/4">
               <label className="text-xs text-gray-400">Grade</label>
               <select
                    className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full"
                    {...register("gradeId")} 
                    defaultValue={data?.gradeId}
               >
                    {
                    grades.map(
                         (
                              grade: { id: number; level: number }) => (
                              <option key={grade.id} value={grade.id}>
                                   {grade.level}
                              </option>
                         )
                    )}
               </select>
               {errors.gradeId?.message && (
                    <p className="text-xs text-red-500">
                         {errors.gradeId.message.toString()}
                    </p>
               )}
            </div>
          </div>
            {state.error && <span className="text-red-500">Something went wrong</span>}
        <button title="" aria-label="button" className="bg-blue-400 text-white p-2 rounded-md">
          {type === "create" ? "create" : "update"}
        </button>
    </form>
  )
}

export default ClassForm;