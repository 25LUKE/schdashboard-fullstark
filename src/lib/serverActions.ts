"use server";

import { revalidatePath } from "next/cache";
import { ClassSchema, SubjectSchema } from "./FormValidationSchemas";
import prisma from "./prisma";


type CreateState = {success: boolean; error: boolean};

export const createSubject = async (
  currentState: CreateState,
  data: SubjectSchema
) => {
  try {
    await prisma.subject.create({
      data: {
        name: data.name,
        teachers: {
          connect: data.teachers.map((teacherId) => ({ id: teacherId })),
        },
      },
    });

//     revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const updateSubject = async (
     currentState: CreateState,
     data: SubjectSchema
) => {
     // console.log(data.name + "Is in the server")
     // Add name to the data base
     try {
          await prisma.subject.update({
               where: {
                   id:data.id
               },
               data: {
                    name: data.name,
                    teachers: {
                         set: data.teachers.map((teacherId) => (
                              {id: teacherId}
                         ))
                    }
               }
          });

          // revalidatePath("/list/subjects")
          return{ success: true, error: false}
     } catch (err) {
          console.log(err);
          return{ success: false, error: true}
     }
}
export const deleteSubject = async (
     currentState: CreateState,
     data: FormData,
) => { 
     const id = data.get("id") as string;
     try {
          await prisma.subject.delete({
               where: {
                   id:parseInt(id)
               },
          });

          // revalidatePath("/list/subjects")
          return{ success: true, error: false}
     } catch (err) {
          console.log(err);
          return{ success: false, error: true}
     }
}

export const createClass = async (
  currentState: CreateState,
  data: ClassSchema
) => {
  try {
    await prisma.class.create({
      data: {
        name: data.name,
        capacity: data.capacity,
        supervisor: {
          connect: { id: data.supervisorId },
        },
        grade: {
          connect: { id: data.gradeId },
        },
      },
    });

//     revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const updateClass = async (
  currentState: CreateState,
  data: ClassSchema
) => {
  try {
    await prisma.class.update({
      where: {
        id: data.id,
      },
      data: {
            // Update class data here
      }
    });

//     revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const deleteClass = async (
  currentState: CreateState,
  data: FormData
) => {
  try {
    await prisma.class.delete({
      where: {
        id: parseInt(data.get("id") as string),
      },
    });

//     revalidatePath("/list/subjects/class");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};