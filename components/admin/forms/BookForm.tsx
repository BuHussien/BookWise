"use client";

import { z } from "zod";
import { useRef } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import FileUpload from "@/components/FileUpload";
import ColorPicker from "../ColorPicker";
import { toast } from "@/components/ui/toast";
import { bookSchema } from "@/lib/validations";
import { createBook, editBook } from "@/lib/admin/actions/book";


type BookFormInput = z.input<typeof bookSchema>;
type BookFormValues = z.output<typeof bookSchema>;
type FieldName = keyof BookFormValues;
type FieldKind = "text" | "number" | "textarea" | "image" | "video" | "color";

type FieldProps = {
  value: unknown;
  onChange: (value: unknown) => void;
  onBlur: () => void;
};

interface Props extends Partial<Book> {
  type?: "create" | "update";
}

const fieldConfig: Record<FieldName, { label: string; placeholder?: string; kind: FieldKind }> = {
  title: { label: "Book Title", placeholder: "Enter the book title", kind: "text" },
  author: { label: "Author", placeholder: "Enter the author name", kind: "text" },
  genre: { label: "Genre", placeholder: "Enter the genre of the book", kind: "text" },
  rating: { label: "Rating", placeholder: "Enter the rating of the book", kind: "number" },
  totalCopies: { label: "Total number of books", placeholder: "Enter the total number of books", kind: "number" },
  coverUrl: { label: "Book Image", placeholder: "Upload a cover image", kind: "image" },
  coverColor: { label: "Book Primary Color", kind: "color" },
  description: { label: "Book Description", placeholder: "Write a brief description of the book", kind: "textarea" },
  videoUrl: { label: "Book Video", placeholder: "Upload a video", kind: "video" },
  summary: { label: "Book Summary", placeholder: "Write a brief summary of the book", kind: "textarea" },
};

const layout: (FieldName | FieldName[])[] = [
  "title",
  "author",
  "genre",
  ["rating", "totalCopies"],
  "coverUrl",
  "coverColor",
  "description",
  "videoUrl",
  "summary",
];

const BookForm = ({ type, ...book }: Props) => {
  const router = useRouter();
  const isSubmittingRef = useRef(false);

  const form = useForm<BookFormInput, unknown, BookFormValues>({
    resolver: zodResolver(bookSchema),
    defaultValues: {
      title: book.title || "",
      author: book.author || "",
      genre: book.genre || "",
      rating: book.rating || 1,
      totalCopies: book.totalCopies || 1,
      coverUrl: book.coverUrl || "",
      coverColor: book.coverColor || "#012B48",
      description: book.description || "",
      videoUrl: book.videoUrl || "",
      summary: book.summary || "",
    },
  });

  async function onSubmit(values: BookFormValues) {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;

    let result: { success: boolean; error?: string };
    try {
      result = type === "create" ? await createBook(values) : await editBook({ bookId: book.id?.toString()!, ...values });
    } catch (error) {
      console.error(error);
      result = { success: false, error: "Something went wrong. Please try again." };
    }
    if (result.success) {
      toast.add({ title: "Success", description: type === "create" ? "The book was added." : "The book was updated." });
      router.push("/admin/books");
      return;
    }
    isSubmittingRef.current = false;
    toast.add({ title: `Error ${type === "create" ? "adding" : "updating"} book`, description: result.error ?? "Something went wrong. Please try again." });
  }

  const renderInput = (name: FieldName, field: FieldProps) => {
    const { kind, placeholder } = fieldConfig[name];
    const value = String(field.value ?? "");

    switch (kind) {
      case "image": return (<FileUpload type="image" accept="image/*" placeholder={placeholder ?? ""} folder="books/covers" variant="light" value={value} onFileChange={field.onChange}/>);
      case "video": return (<FileUpload type="video" accept="video/mp4,video/x-m4v,video/*" placeholder={placeholder ?? ""} folder="books/videos" variant="light" value={value} onFileChange={field.onChange}/>);
      case "color": return <ColorPicker value={value} onPickerChange={field.onChange} />;
      case "textarea": return (<Textarea id={name} name={name} value={value} onChange={field.onChange} onBlur={field.onBlur} placeholder={placeholder} rows={10} className="book-form_input"/>);
      case "number": return (<Input id={name} name={name} type="number" value={value} onChange={field.onChange} onBlur={field.onBlur} placeholder={placeholder} className="book-form_input"/>);
      default: return (<Input id={name} name={name} value={value} onChange={field.onChange} onBlur={field.onBlur} placeholder={placeholder} className="book-form_input"/>);
    }
  };

  const renderField = (name: FieldName) => (
    <Controller key={name} name={name} control={form.control} render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className="flex-1">
          <FieldLabel htmlFor={name} className="text-base font-normal text-dark-500">
            {fieldConfig[name].label}
          </FieldLabel>
          {renderInput(name, field)}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
      <FieldGroup>
        {layout.map((row) =>
          Array.isArray(row) ? (
            <div key={row.join("-")} className="flex flex-col gap-8 lg:flex-row">
              {row.map(renderField)}
            </div>
          ) : (
            renderField(row)
          )
        )}

        <Button type="submit" className="book-form_btn">
          {type === "create" ? "Add Book" : "Update Book"}
        </Button>
      </FieldGroup>
    </form>
  );
};

export default BookForm;