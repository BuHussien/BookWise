interface IProps {
  title?: string;
  books: any[];
  containerClassName?: string;
}
const BookList = ({ title, books, containerClassName }: IProps) => {
  return (
    <section>
      <h2 className="font-bebas-neue text-4xl text-light-100">Popular Books</h2>
    </section>
  );
};

export default BookList;
