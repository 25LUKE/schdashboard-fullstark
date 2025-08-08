import prisma from "@/lib/prisma";
import FormModal from "./FormModal";

export type FromContainerProps = {
    table:
      | "teacher"
      | "student"
      | "parent"
      | "subject"
      | "class"
      | "lesson"
      | "exam"
      | "assignment"
      | "result"
      | "attendance"
      | "event"
      | "announcement";
    type: "create" | "update" | "delete";
    data?: any;
    id?: number | string; // Optional id for update or delete actions
}
const FormContainer = async ({
    table,
    type,
    data,
    id,
  }: FromContainerProps ) => {

     //fetching all the teachers and pass them to our modal
     let relatedData = {};

     if ( type !=="delete") {
          switch (table) {
               case "subject":

               const subjectTeachers = await prisma.teacher.findMany({
                    select: { id: true, name: true, surName: true }
               });
               relatedData = { teachers: subjectTeachers };
               break;
               case "class":

               const classGrade = await prisma.grade.findMany({
                    select: { id: true, level: true }
               });
               const classTeachers = await prisma.teacher.findMany({
                    select: { id: true, name: true, surName: true }
               });
               relatedData = { classes: classGrade, teachers: classTeachers };
               break;

               default:
               break;
          };
     };
     return(
          <div className="">
               <FormModal 
                    table={table} 
                    type={type} 
                    data={data} 
                    id={id} 
                    relatedData={relatedData}
               />
          </div>
     )
}

export default FormContainer;