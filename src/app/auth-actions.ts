
"use server";

import { z } from "zod";

const credentialsSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters long." }),
});

async function processAuthForm(formData: FormData) {
    const validatedData = credentialsSchema.safeParse({
        email: formData.get("email"),
        password: formData.get("password"),
      });
    
      if (!validatedData.success) {
        const formErrors = validatedData.error.flatten().fieldErrors;
        return {
          message: "Invalid input.",
          errors: {
            email: formErrors.email?.[0],
            password: formErrors.password?.[0],
          },
        };
      }
      return {
          message: 'success',
          data: validatedData.data
      }
}


export async function handleSignUp(prevState: any, formData: FormData) {
    return processAuthForm(formData);
}

export async function handleLogIn(prevState: any, formData: FormData) {
    return processAuthForm(formData);
}

export async function processProfileUpdate(prevState: any, formData: FormData) {
  const newDisplayName = formData.get('displayName');
  if (typeof newDisplayName !== 'string' || newDisplayName.length < 3) {
    return { message: 'Display name must be at least 3 characters long.' };
  }
  return { message: 'success', payload: { displayName: newDisplayName } };
}

export async function processPasswordChange(prevState: any, formData: FormData) {
    const newPassword = formData.get("password");
    const confirmNewPassword = formData.get("confirmPassword");

    if (newPassword !== confirmNewPassword) {
        return { message: "Passwords do not match." };
    }

    const validatedPassword = credentialsSchema.pick({ password: true }).safeParse({ password: newPassword });

    if (!validatedPassword.success) {
        return { message: validatedPassword.error.flatten().fieldErrors.password?.[0] };
    }

    return { message: "success", payload: validatedPassword.data };
}

