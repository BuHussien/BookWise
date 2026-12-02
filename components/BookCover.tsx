import { cn } from "cn";
import Image from "next/image";
import BookCoverSvg from "./BookCoverSvg";

type BookCoverVariant = "extraSmall" | "small" | "medium" | "regular" | "wide";
const variantStyles: Record<BookCoverVariant, string> = {
  extraSmall: "book-cover_extra_small",
  small: "book-cover_small",
  medium: "book-cover_medium",
  regular: "book-cover_regular",
  wide: "book-cover_wide",
};
interface IProps {
  variant?: BookCoverVariant;
  className?: string;
  coverColor: string;
  coverImg: string;
}
const BookCover = ({ variant = "regular", className, coverColor="#012B48", coverImg="https://placehold.co/400x600.png" }: IProps) => {
  return (
    <div className={cn('relative transition-all duration-300', variantStyles[variant], className)}>
        <BookCoverSvg coverColor={coverColor} />
        <div className="absolute z-10" style={{left: '12%', width: '87.5%', height: '88%'}}>
            <Image alt="Book Cover" src={coverImg} fill className="rounded-sm" />
        </div>
    </div>
  )
}

export default BookCover