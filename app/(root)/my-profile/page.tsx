import { signOut } from "@/auth";
import BookList from "@/components/BookList";
import { Button } from "@/components/ui/button";
import { sampleBooks } from "@/constants";

const ProfilePage = () => {
  return (
    <main>
        <form className="mb-10" action={ async() => {"use server"; await signOut();}}>
            <Button type="submit" size='lg' className="p-6 text-black">
                LOGOUT
            </Button>
        </form>
        <BookList books={sampleBooks as Book[]} title="Borrowed Books" />
    </main>
  )
}

export default ProfilePage