"use client"

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { subjectSchema, SubjectSchema } from "@/lib/FormValidationSchemas";
import { createSubject, updateSubject } from "@/lib/serverActions";
import { Dispatch, SetStateAction,  useActionState,  useEffect } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

const SubjectForm = ({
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
    } = useForm<SubjectSchema>({
        resolver: zodResolver(subjectSchema)
    });

     const [state, formAction] = useActionState(
          type==="create" ? createSubject: updateSubject,
          {
               success:false, 
               error:false
          }
     )

     const onSubmit = handleSubmit((data) => {
     //     console.log(data);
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

     const teachers = relatedData;

     return (
     <form className='flex flex-col gap-8' onSubmit={onSubmit}>
        <h1 className="text-xl font-semibold">
          {type==="create" ? "create a new Subjects" : "update a new Subject"}
        </h1>
        
        <div className="flex justify-between flex-wrap gap-4">
          <InputField 
               label="Subject Name" 
               name="name"
               defaultValue={data?.name} 
               register={register} 
               error={errors?.name}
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
               <label className="text-xs text-gray-400">Teachers</label>
               <select
                    multiple
                    className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full"
                    {...register("teachers")} 
                    defaultValue={data?.teachers}
               >
                    {
                    teachers?.teachers?.map((teacher: { id: number; name: string; surName: string }) => (
                         <option key={teacher.id} value={teacher.id}>
                              {teacher.name + " " + teacher.surName}
                         </option>
                    ))}
               </select>
               {errors.teachers?.message && (
                    <p className="text-xs text-red-500">
                         {errors.teachers.message.toString()}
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

export default SubjectForm;