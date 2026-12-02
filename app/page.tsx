import { Button } from "@/components/ui/button";

export default function Home() {
  return (
   <div className="flex flex-col gap-4 p-4">
      <p>hihihihiasdasfasfafafadasdas</p>
      <Button>
        Primary Button
      </Button>
      <Button variant="default" size="default">
        Secondary Button
      </Button>
      <Button variant="secondary" size="icon-lg">
        Ghost Button
      </Button>
   </div>
  );
}
