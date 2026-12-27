// import React from "react";
// import { Button } from "@/components/ui/button";
// import { ChevronLeft, ChevronRight } from "lucide-react";

// const PaginationControls = ({ page, totalPages, onChange }) => {
//   return (
//     <div className="flex items-center justify-center gap-4 mt-8">
//       <Button
//         variant="outline"
//         size="sm"
//         disabled={page <= 1}
//         onClick={() => onChange(page - 1)}
//         className="gap-2"
//       >
//         <ChevronLeft className="w-4 h-4" />
//         Previous
//       </Button>

//       <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted/50 border border-border">
//         <span className="text-sm font-medium">
//           Page <span className="text-primary font-semibold">{page}</span> of <span className="text-primary font-semibold">{totalPages}</span>
//         </span>
//       </div>

//       <Button
//         variant="outline"
//         size="sm"
//         disabled={page >= totalPages}
//         onClick={() => onChange(page + 1)}
//         className="gap-2"
//       >
//         Next
//         <ChevronRight className="w-4 h-4" />
//       </Button>
//     </div>
//   );
// };

// export default PaginationControls;


import React from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

const PaginationControls = ({ page, totalPages, onChange, loading = false }) => {
  const isFirstPage = page <= 1;
  const isLastPage = page >= totalPages;

  return (
    <div className="flex items-center justify-center gap-4 mt-8">
      <Button
        variant="outline"
        size="sm"
        disabled={isFirstPage || loading}
        onClick={() => onChange(page - 1)}
        className="group gap-2 cursor-pointer transition-all duration-200 hover:bg-primary/15 hover:text-primary hover:border-primary/60 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
        Previous
      </Button>

      <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted/50 border border-border transition-colors duration-200 hover:border-primary/40">
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
        ) : null}
        <span className="text-sm font-medium select-none">
          Page{" "}
          <span
            key={page}
            className="inline-block text-primary font-semibold transition-all duration-200 animate-in fade-in zoom-in-95"
          >
            {page}
          </span>{" "}
          of <span className="text-primary font-semibold">{totalPages}</span>
        </span>
      </div>

      <Button
        variant="outline"
        size="sm"
        disabled={isLastPage || loading}
        onClick={() => onChange(page + 1)}
        className="group gap-2 cursor-pointer transition-all duration-200 hover:bg-primary/15 hover:text-primary hover:border-primary/60 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next
        <ChevronRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
      </Button>
    </div>
  );
};

export default PaginationControls;