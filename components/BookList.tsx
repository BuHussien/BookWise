import BookCard from "./BookCard";

interface IProps {
  title?: string;
  books: Book[];
  containerClassName?: string;
}
const BookList = ({ title, books, containerClassName }: IProps) => {
  return (
    <section>
      <h2 className="font-bebas-neue text-4xl text-light-100">Popular Books</h2>
      <ul className="book-list">
        {books.map((book) => ( <BookCard key={book.title} {...book} /> ))}
      </ul>
    </section>
  );
};

export default BookList;
